Pasting the output of `python -m pytest -v` here:
(.venv) PS D:\Exam\backend> python -m pytest -v                
=================================================================== test session starts ===================================================================
platform win32 -- Python 3.15.0, pytest-9.2.0, pluggy-1.7.0 -- D:\Exam\backend\.venv\Scripts\python.exe
cachedir: .pytest_cache
rootdir: D:\Exam\backend
configfile: pytest.ini
testpaths: tests
plugins: anyio-4.16.0
collected 2 items                                                                                                                                          

tests/test_app.py::test_login PASSED                                                                                                                 [ 50%]
tests/test_app.py::test_user_cannot_access_another_users_task PASSED                                                                                 [100%]

==================================================================== 2 passed in 1.06s ====================================================================
(.venv) PS D:\Exam\backend> 

## Browser smoke check

| Step | Expected result | Pass or fail |
| --- | --- | --- |
| Register and log in | Dashboard opens | Pass |
| Create a task | It appears in the list | Pass |
| Edit the task | The new values are shown | Pass |
| Refresh the page and restart the backend | The task is still there | Pass |
| Log in as a second user in a private window | The first user's task is not listed | Pass |
| Open the first user's task URL as the second user | "Task not found" | pass |
| Change `task_token` in Local Storage to `bad`, then refresh | Login page with a session message | Pass |
| Log in again | Tasks are back | Pass |
| Delete the task | It leaves the list and stays gone after refresh | Pass |

