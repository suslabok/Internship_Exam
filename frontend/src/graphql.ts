import { gql, type TypedDocumentNode } from "@apollo/client";
import { useMutation } from "@apollo/client/react";
import type { Task, TaskInput, User } from "./types";

// TypedDocumentNode<Result, Variables> lets TypeScript check every query and mutation

// Login and register share these types, because one page uses both
interface AuthData {
  registerUser?: { token: string };
  loginUser?: { token: string };
}
interface AuthVariables {
  name?: string;
  email: string;
  password: string;
}
type NoVariables = Record<string, never>;

export const REGISTER: TypedDocumentNode<AuthData, AuthVariables> = gql`
  mutation RegisterUser($name: String!, $email: String!, $password: String!) {
    registerUser(name: $name, email: $email, password: $password) {
      token
    }
  }
`;

export const LOGIN: TypedDocumentNode<AuthData, AuthVariables> = gql`
  mutation LoginUser($email: String!, $password: String!) {
    loginUser(email: $email, password: $password) {
      token
    }
  }
`;

export const GET_CURRENT_USER: TypedDocumentNode<{ getCurrentUser: User }, NoVariables> = gql`
  query GetCurrentUser {
    getCurrentUser {
      id
      name
      email
    }
  }
`;

const TASK_FIELDS = gql`
  fragment TaskFields on Task {
    id
    title
    description
    status
    priority
    dueDate
    createdAt
    updatedAt
  }
`;

export const GET_TASKS: TypedDocumentNode<{ getTasks: Task[] }, NoVariables> = gql`
  query GetTasks {
    getTasks {
      ...TaskFields
    }
  }
  ${TASK_FIELDS}
`;

export const GET_TASK: TypedDocumentNode<{ getTaskById: Task }, { id: number }> = gql`
  query GetTaskById($id: Int!) {
    getTaskById(id: $id) {
      ...TaskFields
    }
  }
  ${TASK_FIELDS}
`;

const CREATE_TASK: TypedDocumentNode<{ createTask: Task }, { input: TaskInput }> = gql`
  mutation CreateTask($input: TaskInput!) {
    createTask(input: $input) {
      ...TaskFields
    }
  }
  ${TASK_FIELDS}
`;

const UPDATE_TASK: TypedDocumentNode<{ updateTask: Task }, { id: number; input: TaskInput }> = gql`
  mutation UpdateTask($id: Int!, $input: TaskInput!) {
    updateTask(id: $id, input: $input) {
      ...TaskFields
    }
  }
  ${TASK_FIELDS}
`;

const DELETE_TASK: TypedDocumentNode<{ deleteTask: boolean }, { id: number }> = gql`
  mutation DeleteTask($id: Int!) {
    deleteTask(id: $id)
  }
`;

// After create and delete the list is fetched again.
// After update Apollo refreshes the UI itself, because the task has the same id.
const refreshList = {
  refetchQueries: [{ query: GET_TASKS }],
  awaitRefetchQueries: true,
};

export const useCreateTask = () => useMutation(CREATE_TASK, refreshList);
export const useUpdateTask = () => useMutation(UPDATE_TASK);
export const useDeleteTask = () => useMutation(DELETE_TASK, refreshList);
