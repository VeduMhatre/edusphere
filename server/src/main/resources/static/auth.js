// ===============================
// EduSphere - auth.js (login + register)
// ===============================

let loginForm = document.getElementById("loginForm");
let registerForm = document.getElementById("registerForm");
let authError = document.getElementById("authError");
let authBtn = document.getElementById("authBtn");


// ---------- login ----------
if (loginForm)
{
	// already logged in -> go to dashboard
	if (localStorage.getItem("token"))
	{
		window.location.replace("index.html");
	}

	loginForm.addEventListener("submit", login);
}

function login(event)
{
	event.preventDefault();
	authError.textContent = "";

	let email = document.getElementById("email").value.trim();
	let password = document.getElementById("password").value;

	if (email === "" || password === "")
	{
		authError.textContent = "Please enter email and password";
		return;
	}

	authBtn.disabled = true;

	fetch(API_BASE + "/auth/login", {
		method : "POST",
		headers : { "Content-Type" : "application/json" },
		body : JSON.stringify({ email : email, password : password })
	})
	.then(res => res.text().then(text => ({ status : res.status, text : text })))
	.then(result => {

		if (result.status === 200)
		{
			let data = JSON.parse(result.text);
			localStorage.setItem("token", data.token);
			localStorage.setItem("role", data.role);
			localStorage.setItem("name", data.name);
			window.location.href = "index.html";
		}
		else
		{
			authError.textContent = result.text || "Login failed";
			authBtn.disabled = false;
		}
	})
	.catch(err => {
		authError.textContent = "Could not reach the server. Is the backend running?";
		authBtn.disabled = false;
	});
}


// ---------- register (students only) ----------
if (registerForm)
{
	registerForm.addEventListener("submit", register);
}

function register(event)
{
	event.preventDefault();
	authError.textContent = "";

	let name = document.getElementById("name").value.trim();
	let email = document.getElementById("email").value.trim();
	let password = document.getElementById("password").value;
	let confirm = document.getElementById("confirmPassword").value;

	if (name === "")
	{
		authError.textContent = "Name should not be empty";
		return;
	}

	if (!email.match("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$"))
	{
		authError.textContent = "Please enter a valid email";
		return;
	}

	if (password.length < 6)
	{
		authError.textContent = "Password must be at least 6 characters";
		return;
	}

	if (password !== confirm)
	{
		authError.textContent = "Passwords do not match";
		return;
	}

	authBtn.disabled = true;

	fetch(API_BASE + "/auth/register", {
		method : "POST",
		headers : { "Content-Type" : "application/json" },
		body : JSON.stringify({ name : name, email : email, password : password })
	})
	.then(res => res.text())
	.then(data => {

		if (data.startsWith("Registered"))
		{
			alert("Registration successful. Please login.");
			window.location.href = "login.html";
		}
		else
		{
			authError.textContent = data;
			authBtn.disabled = false;
		}
	})
	.catch(err => {
		authError.textContent = "Could not reach the server. Is the backend running?";
		authBtn.disabled = false;
	});
}
