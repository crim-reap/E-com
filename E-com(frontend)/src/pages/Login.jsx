import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import "../components/Login.css";

const Login = ({ onLogin }) => {
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const [input, setInput] = useState({
        email: "",
        password: ""
    });

    const handleLogin = async (e) => {
        e.preventDefault();
        if (input.email === "" || input.password === "") {
            alert("Please enter correct details!");
        } else {
            try {
                const response = await fetch("http://localhost:8080/api/users/login", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(input),
                });

                if (response.ok) {
                    const userData = await response.json();
                    alert("Login successful");
                    onLogin(userData);
                    navigate("/");
                } else {
                    const errorText = await response.text();
                    setMessage(errorText || "Invalid email or password");
                }
            } catch (error) {
                console.error("Error during login:", error);
                setMessage("An error occurred during login. Please ensure the backend is running.");
            }
        }
    };

    return (
        <div>
            <p className='msg'>{message}</p>
            <div className="contain">
                <form onSubmit={handleLogin}>
                    <h1 className="s">Login</h1>
                    <div className="acc">
                        <input type="email" name="email" placeholder="Enter your Email"
                            onChange={(e) => setInput({ ...input, [e.target.name]: e.target.value })} />
                        <input type="password" name="password" placeholder="Enter your Password"
                            onChange={(e) => setInput({ ...input, [e.target.name]: e.target.value })} />
                        <button className="b">Login</button>
                        <p className="l">Don't have an Account? <a href="/signup">Create here</a></p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
