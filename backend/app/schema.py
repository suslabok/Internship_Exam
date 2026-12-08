import re
from datetime import date, datetime

import strawberry
from graphql import GraphQLError
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from strawberry.extensions import MaskErrors

from app import models
from app.auth import create_token, hash_password, read_token, verify_password

Status = strawberry.enum(models.Status)
Priority = strawberry.enum(models.Priority)


#  GraphQL types 

@strawberry.type(name="User")
class UserType:  # password_hash is left out on purpose
    id: int
    name: str
    email: str


@strawberry.type(name="Task")
class TaskType:
    id: int
    title: str
    description: str
    status: Status
    priority: Priority
    due_date: date | None
    created_at: datetime
    updated_at: datetime


@strawberry.type
class AuthPayload:
    token: str
    user: UserType


@strawberry.input
class TaskInput:
    title: str
    description: str = ""
    status: Status = models.Status.TODO
    priority: Priority = models.Priority.MEDIUM
    due_date: date | None = None


#  Helpers

def error(message: str, code: str) -> GraphQLError:
    return GraphQLError(message, extensions={"code": code})


def require_user(info: strawberry.Info) -> models.User:
    """Every private operation calls this first."""
    user_id = read_token(info.context["auth_header"])
    user = info.context["db"].get(models.User, user_id) if user_id else None
    if user is None:
        raise error("Please log in to continue", "UNAUTHENTICATED")
    return user


def get_own_task(info: strawberry.Info, task_id: int) -> models.Task:
    """Find a task by id AND owner. Another user's task looks like a missing one."""
    user = require_user(info)
    task = info.context["db"].scalar(
        select(models.Task).where(
            models.Task.id == task_id, models.Task.owner_id == user.id
        )
    )
    if task is None:
        raise error("Task not found", "NOT_FOUND")
    return task


def clean_task(data: TaskInput) -> dict:
    title = data.title.strip()
    description = data.description.strip()
    if not 1 <= len(title) <= 150:
        raise error("Title must be 1 to 150 characters", "BAD_USER_INPUT")
    if len(description) > 2000:
        raise error("Description must be 2000 characters or less", "BAD_USER_INPUT")
    return {
        "title": title,
        "description": description,
        "status": data.status,
        "priority": data.priority,
        "due_date": data.due_date,
    }


#  Queries 

@strawberry.type
class Query:
    @strawberry.field
    def get_current_user(self, info: strawberry.Info) -> UserType:
        return require_user(info)

    @strawberry.field
    def get_tasks(self, info: strawberry.Info) -> list[TaskType]:
        user = require_user(info)
        query = (
            select(models.Task)
            .where(models.Task.owner_id == user.id)
            .order_by(models.Task.id.desc())
        )
        return info.context["db"].scalars(query).all()

    @strawberry.field
    def get_task_by_id(self, info: strawberry.Info, id: int) -> TaskType:
        return get_own_task(info, id)


# ---------- Mutations ----------

@strawberry.type
class Mutation:
    @strawberry.mutation
    def register_user(
        self, info: strawberry.Info, name: str, email: str, password: str
    ) -> AuthPayload:
        db = info.context["db"]
        name, email = name.strip(), email.strip().lower()

        if not 1 <= len(name) <= 100:
            raise error("Name must be 1 to 100 characters", "BAD_USER_INPUT")
        if len(email) > 255 or not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
            raise error("Enter a valid email address", "BAD_USER_INPUT")
        if len(password) < 8 or len(password.encode()) > 72:
            raise error("Password must be 8 to 72 characters", "BAD_USER_INPUT")

        user = models.User(name=name, email=email, password_hash=hash_password(password))
        db.add(user)
        try:
            db.commit()
        except IntegrityError:  # the unique email constraint failed
            db.rollback()
            raise error("This email is already registered", "BAD_USER_INPUT")
        return AuthPayload(token=create_token(user.id), user=user)

    @strawberry.mutation
    def login_user(self, info: strawberry.Info, email: str, password: str) -> AuthPayload:
        user = info.context["db"].scalar(
            select(models.User).where(models.User.email == email.strip().lower())
        )
        # Same message for both cases, so nobody can discover registered emails here
        if user is None or not verify_password(password, user.password_hash):
            raise error("Incorrect email or password", "INVALID_CREDENTIALS")
        return AuthPayload(token=create_token(user.id), user=user)

    @strawberry.mutation
    def create_task(self, info: strawberry.Info, input: TaskInput) -> TaskType:
        user = require_user(info)
        db = info.context["db"]
        # The owner comes from the token, never from the client's input
        task = models.Task(**clean_task(input), owner_id=user.id)
        db.add(task)
        db.commit()
        return task

    @strawberry.mutation
    def update_task(self, info: strawberry.Info, id: int, input: TaskInput) -> TaskType:
        """Replaces all editable fields, so the client sends the full task."""
        task = get_own_task(info, id)
        for field, value in clean_task(input).items():
            setattr(task, field, value)
        info.context["db"].commit()
        return task

    @strawberry.mutation
    def delete_task(self, info: strawberry.Info, id: int) -> bool:
        db = info.context["db"]
        db.delete(get_own_task(info, id))
        db.commit()
        return True


def is_unexpected(err: GraphQLError) -> bool:
    # Our own errors are safe to show. Anything else (e.g. a database error) is hidden.
    original = err.original_error
    return original is not None and not isinstance(original, GraphQLError)


schema = strawberry.Schema(
    query=Query,
    mutation=Mutation,
    extensions=[lambda: MaskErrors(should_mask_error=is_unexpected)],
)