import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { getAuth } from './lib/auth.js';
import Navbar from './components/Navbar.jsx';
import PrivateRoute from './components/PrivateRoute.jsx';
import Home from './pages/Home.jsx';
import Signup from './pages/Signup.jsx';
import Signin from './pages/Signin.jsx';
import MyLoans from './pages/MyLoans.jsx';
import Profile from './pages/Profile.jsx';
import Users from './pages/Users.jsx';

export default function App() {
    const [auth, setAuth] = useState(() => getAuth());

    return (
        <BrowserRouter>
            <Navbar auth={auth} onAuthChange={setAuth} />
            <main className="container">
                <Routes>
                    <Route path="/" element={<Home auth={auth} />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/signin" element={<Signin onAuthChange={setAuth} />} />
                    <Route
                        path="/my-loans"
                        element={
                            <PrivateRoute>
                                <MyLoans />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/profile"
                        element={
                            <PrivateRoute>
                                <Profile auth={auth} onAuthChange={setAuth} />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/users"
                        element={
                            <PrivateRoute roles={['admin', 'librarian']}>
                                <Users auth={auth} />
                            </PrivateRoute>
                        }
                    />
                </Routes>
            </main>
        </BrowserRouter>
    );
}
