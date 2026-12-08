import { useQuery } from "@apollo/client/react";
import { Link } from "react-router-dom";
import { logout } from "../apollo";
import { GET_CURRENT_USER } from "../graphql";

// Top bar shared by the dashboard and the task detail page
export default function Header() {
  const { data } = useQuery(GET_CURRENT_USER);

  return (
    <header className="bg-ink text-white">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4">
        <Link to="/" className="text-xl font-bold">Taskbook</Link>
        <div className="flex min-w-0 gap-4">
          <span className="truncate text-white/80">{data?.getCurrentUser.name}</span>
          <button onClick={() => logout()} className="shrink-0 font-medium hover:underline">
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}