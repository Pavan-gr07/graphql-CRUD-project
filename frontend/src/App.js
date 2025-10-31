import React, { useState } from "react";
import {
  ApolloClient,
  InMemoryCache,
  ApolloProvider,
  useQuery,
  useMutation,
  gql,
} from "@apollo/client";

// ⚙️ Setup Apollo Client
const client = new ApolloClient({
  uri: "http://localhost:4000",
  cache: new InMemoryCache(),
});


// Key idea:
// With REST, you often get too much or too little data from a single endpoint.
// With GraphQL, you can ask exactly for what you need — no more, no less.
// 📜 GraphQL Queries & Mutations
const GET_USERS = gql`
  query {
    users {
      id
      name
      email
    }
  }
`;

const ADD_USER = gql`
  mutation AddUser($name: String!, $email: String!) {
    addUser(name: $name, email: $email) {
      id
      name
      email
    }
  }
`;

const UPDATE_USER = gql`
  mutation UpdateUser($id: ID!, $name: String!, $email: String!) {
    updateUser(id: $id, name: $name, email: $email) {
      id
      name
      email
    }
  }
`;

const DELETE_USER = gql`
  mutation DeleteUser($id: ID!) {
    deleteUser(id: $id)
  }
`;

// 🧠 Main Users Component
function Users() {
  const { loading, error, data, refetch } = useQuery(GET_USERS);
  const [addUser] = useMutation(ADD_USER);
  const [updateUser] = useMutation(UPDATE_USER);
  const [deleteUser] = useMutation(DELETE_USER);

  const [form, setForm] = useState({ name: "", email: "", id: null });

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.id) {
      await updateUser({ variables: form });
    } else {
      await addUser({ variables: { name: form.name, email: form.email } });
    }
    setForm({ name: "", email: "", id: null });
    refetch();
  };

  const handleEdit = (user) => {
    setForm(user);
  };

  const handleDelete = async (id) => {
    await deleteUser({ variables: { id } });
    refetch();
  };

  return (
    <div style={{ padding: "30px", fontFamily: "Arial" }}>
      <h2>👥 GraphQL CRUD Users</h2>

      <form onSubmit={handleSubmit} style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <button type="submit" style={{ marginLeft: "10px" }}>
          {form.id ? "Update" : "Add"}
        </button>
        {form.id && (
          <button
            type="button"
            onClick={() => setForm({ name: "", email: "", id: null })}
            style={{ marginLeft: "10px" }}
          >
            Cancel
          </button>
        )}
      </form>

      <ul>
        {data.users.map((user) => (
          <li key={user.id} style={{ marginBottom: "10px" }}>
            <strong>{user.name}</strong> — {user.email}
            <button
              onClick={() => handleEdit(user)}
              style={{ marginLeft: "10px" }}
            >
              ✏️ Edit
            </button>
            <button
              onClick={() => handleDelete(user.id)}
              style={{ marginLeft: "10px" }}
            >
              🗑️ Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// 🔗 Wrap with ApolloProvider
function App() {
  return (
    <ApolloProvider client={client}>
      <Users />
    </ApolloProvider>
  );
}

export default App;
