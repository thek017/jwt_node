import {useState} from 'react';
function App() {
  const [loggedIn , setLoggedIn] = useState(false);
  return (
    <>
      {loggedIn ? (
        <div>
          <h1>Welcome back!</h1>
          <button onClick={() => setLoggedIn(false)}>Logout</button>
        </div>
      ) : (
        <div>
          <h1>Please log in.</h1>
          <button onClick={() => setLoggedIn(true)}>Login</button>
        </div>
      )}
    </>
  );
}

export default App;