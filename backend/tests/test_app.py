REGISTER = """
mutation ($email: String!) {
  registerUser(name: "Test", email: $email, password: "password123") { token }
}"""
LOGIN = """
mutation ($email: String!, $password: String!) {
  loginUser(email: $email, password: $password) { token user { email } }
}"""
ME = "{ getCurrentUser { email } }"


def register(gql, email):
    return gql(REGISTER, {"email": email})["data"]["registerUser"]["token"]


def error_code(result):
    return result["errors"][0]["extensions"]["code"]


def test_login(gql):
    register(gql, "asha@example.com")

    # Correct password gives a token that works
    good = gql(LOGIN, {"email": "asha@example.com", "password": "password123"})
    token = good["data"]["loginUser"]["token"]
    assert gql(ME, token=token)["data"]["getCurrentUser"]["email"] == "asha@example.com"

    # Wrong password and a fake token are both rejected
    bad = gql(LOGIN, {"email": "asha@example.com", "password": "wrong-password"})
    assert error_code(bad) == "INVALID_CREDENTIALS"
    assert error_code(gql(ME, token="fake.token.here")) == "UNAUTHENTICATED"


def test_user_cannot_access_another_users_task(gql):
    asha = register(gql, "asha@example.com")
    bikash = register(gql, "bikash@example.com")
    created = gql('mutation { createTask(input: {title: "Private"}) { id } }', token=asha)
    task_id = created["data"]["createTask"]["id"]

    # Bikash cannot list, read, update or delete Asha's task
    assert gql("{ getTasks { id } }", token=bikash)["data"]["getTasks"] == []
    for query in (
        "query ($id: Int!) { getTaskById(id: $id) { title } }",
        'mutation ($id: Int!) { updateTask(id: $id, input: {title: "Hacked"}) { id } }',
        "mutation ($id: Int!) { deleteTask(id: $id) }",
    ):
        assert error_code(gql(query, {"id": task_id}, bikash)) == "NOT_FOUND"

    # Asha's task is unchanged
    tasks = gql("{ getTasks { title } }", token=asha)["data"]["getTasks"]
    assert tasks == [{"title": "Private"}]
