
// ===============================
// EduSphere - script.js
// ===============================

let baseUrl = API_BASE + "/courses";
let editMode = false;
let courses = [];

let token = localStorage.getItem("token");
let role = localStorage.getItem("role");
let userName = localStorage.getItem("name");

let canManage = (role === "ADMIN" || role === "TEACHER");
let isStudent = (role === "STUDENT");
let myEnrollments = [];

let validStatuses = ["Upcoming", "Active", "Inactive"];

function badgeClass(status)
{
	if (status === "Active") return "active";
	if (status === "Inactive") return "inactive";
	if (status === "Upcoming") return "upcoming";
	return "unknown";
}

let modal = document.getElementById("courseModal");
let modalTitle = document.getElementById("modalTitle");
let form = document.getElementById("courseForm");
let formError = document.getElementById("formError");
let saveBtn = document.getElementById("saveBtn");

let addCourseBtn = document.getElementById("addCourseBtn");
let addTeacherBtn = document.getElementById("addTeacherBtn");
let actionsHeader = document.getElementById("actionsHeader");

// Prevent course data from breaking HTML.
function safe(text)
{
	let div = document.createElement("div");
	div.textContent = text;
	return div.innerHTML;
}


// ---------- Login / Logout ----------

function logout()
{
	localStorage.removeItem("token");
	localStorage.removeItem("role");
	localStorage.removeItem("name");
	window.location.replace("login.html");
}

// Adds JWT token to every backend request.
function api(url, method, body)
{
	let options = {
		method : method,
		headers : {
			"Authorization" : "Bearer " + localStorage.getItem("token")
		}
	};

	if (body !== undefined && body !== null)
	{
		options.headers["Content-Type"] = "application/json";
		options.body = JSON.stringify(body);
	}

	return fetch(url, options)
	.then(res => res.text().then(text => {

		if (res.status === 401)
		{
			alert("Session expired. Please login again.");
			logout();
			return new Promise(function(){});   // page is leaving, stop here
		}

		if (res.status === 403)
		{
			return "Error: You are not allowed to do this";
		}

		if (!res.ok)
		{
			return "Error: Request failed (" + res.status + ")";
		}

		return text;
	}));
}


// ---------- Role-based Dashboard ----------

document.getElementById("userName").textContent = userName || "";

let roleBadge = document.getElementById("userRole");
roleBadge.textContent = role || "";
roleBadge.classList.add((role || "").toLowerCase());

if (!canManage)
{
	addCourseBtn.hidden = true;
	actionsHeader.textContent = "Enrollment";
}

document.getElementById("myCoursesSection").hidden = !isStudent;

if (role === "ADMIN")
{
	addTeacherBtn.hidden = false;
}

document.getElementById("logoutBtn").addEventListener("click", logout);


// ---------- Course Form ----------

function openForm()
{
	form.reset();
	formError.textContent = "";
	document.getElementById("courseId").value = "";
	document.getElementById("status").value = "Upcoming";

	modalTitle.textContent = "Add Course";
	saveBtn.textContent = "Save";
	editMode = false;

	modal.classList.add("show");
	document.getElementById("courseCode").focus();
}

function closeForm()
{
	modal.classList.remove("show");
}

addCourseBtn.addEventListener("click", openForm);
document.getElementById("cancelBtn").addEventListener("click", closeForm);


// ---------- Add / Update Course ----------

form.addEventListener("submit", save);

function save(event)
{
	event.preventDefault();

	if (!canManage) return;

	let id = document.getElementById("courseId");
	let code = document.getElementById("courseCode");
	let name = document.getElementById("courseName");
	let instructor = document.getElementById("courseInstructor");
	let duration = document.getElementById("duration");
	let fees = document.getElementById("fees");
	let status = document.getElementById("status");

	if (code.value.trim() === "")
	{
		formError.textContent = "Course code should not be empty";
		code.focus();
		return;
	}

	if (name.value.trim() === "")
	{
		formError.textContent = "Course name should not be empty";
		name.focus();
		return;
	}

	if (instructor.value.trim() === "")
	{
		formError.textContent = "Instructor should not be empty";
		instructor.focus();
		return;
	}

	if (duration.value === "" || parseInt(duration.value) < 1)
	{
		formError.textContent = "Duration must be 1 or more";
		duration.focus();
		return;
	}

	if (fees.value === "" || parseFloat(fees.value) < 0)
	{
		formError.textContent = "Fees cannot be empty or negative";
		fees.focus();
		return;
	}

	if (!validStatuses.includes(status.value))
	{
		formError.textContent = "Please select a status";
		status.focus();
		return;
	}

	let course = {
		courseCode : code.value.trim(),
		courseName : name.value.trim(),
		courseInstructor : instructor.value.trim(),
		duration : parseInt(duration.value),
		fees : parseFloat(fees.value),
		status : status.value
	};

	let url = "";
	let method = "";

	if (editMode)
	{
		course.id = parseInt(id.value);
		url = baseUrl + "/update/" + id.value;
		method = "PUT";
	}
	else
	{
		url = baseUrl + "/add";
		method = "POST";
	}

	saveBtn.disabled = true;

	api(url, method, course)
	.then(data => {

		if (data.includes("Record Created") || data.includes("Record Updated"))
		{
			alert(data);
			closeForm();
			show();
		}
		else
		{
			formError.textContent = data;
		}

		saveBtn.disabled = false;
	})
	.catch(err => {
		alert("Issue: " + err);
		saveBtn.disabled = false;
	});
}


// ---------- Display Courses ----------

function show()
{
	api(baseUrl + "/all", "GET")
	.then(text => {

		if (text.startsWith("Error"))
		{
			alert(text);
			return;
		}

		courses = JSON.parse(text);

		if (isStudent)
		{
			return loadMyCourses();
		}
	})
	.then(() => {
		showTable();
		showCards();
	})
	.catch(err => {
		alert("Read issue: " + err);
	});
}

function showTable()
{
	let info = document.getElementById("coursesBody");

	let search = document.querySelector(".filters input").value.trim().toLowerCase();
	let statusValue = document.querySelector(".filters select").value;

	let output = "";
	let count = 0;

	for (let i = 0; i < courses.length; i++)
	{
		let c = courses[i];

		let matchText = c.courseName.toLowerCase().includes(search)
					 || c.courseCode.toLowerCase().includes(search);

		let matchStatus = (statusValue === "" || c.status === statusValue);

		if (!matchText || !matchStatus) continue;

		count++;

		output += "<tr>";
		output += "<td>" + safe(c.courseCode) + "</td>";
		output += "<td>" + safe(c.courseName) + "</td>";
		output += "<td>" + safe(c.courseInstructor) + "</td>";
		output += "<td>" + c.duration + " months</td>";
		output += "<td>₹" + Number(c.fees).toLocaleString("en-IN") + "</td>";
		output += "<td><span class='badge " + badgeClass(c.status) + "'>" + safe(c.status) + "</span></td>";

		if (canManage)
		{
			output += "<td>"
					+ "<button class='action-btn view' onclick='viewStudents(" + c.id + ")'>Students</button>"
					+ "<button class='action-btn' onclick='editCourse(" + c.id + ")'>Edit</button>"
					+ "<button class='action-btn delete' onclick='delCourse(" + c.id + ")'>Delete</button>"
					+ "</td>";
		}
		else
		{
			output += "<td>" + enrollCell(c) + "</td>";
		}

		output += "</tr>";
	}

	if (count === 0)
	{
		output = "<tr><td colspan='7'>No courses found.</td></tr>";
	}

	info.innerHTML = output;
}

function showCards()
{
	let cards = document.querySelectorAll(".summary-cards .card p");

	let active = 0;
	let names = [];

	for (let i = 0; i < courses.length; i++)
	{
		if (courses[i].status === "Active")
		{
			active++;
		}

		let ins = courses[i].courseInstructor.trim().toLowerCase();

		if (!names.includes(ins))
		{
			names.push(ins);
		}
	}

	cards[0].textContent = courses.length;
	cards[1].textContent = active;
	cards[2].textContent = names.length;
}

show();


// ---------- Edit Course ----------

function editCourse(id)
{
	if (!canManage) return;

	let c = courses.find(x => x.id === id);
	if (!c) return;

	form.reset();
	formError.textContent = "";

	document.getElementById("courseId").value = c.id;
	document.getElementById("courseCode").value = c.courseCode;
	document.getElementById("courseName").value = c.courseName;
	document.getElementById("courseInstructor").value = c.courseInstructor;
	document.getElementById("duration").value = c.duration;
	document.getElementById("fees").value = c.fees;

	if (validStatuses.includes(c.status))
	{
		document.getElementById("status").value = c.status;
	}
	else
	{
		document.getElementById("status").value = "";
		formError.textContent = "Old status '" + c.status + "' is not valid. Please select a status.";
	}

	modalTitle.textContent = "Edit Course";
	saveBtn.textContent = "Update";
	editMode = true;
	modal.classList.add("show");
}


// ---------- Delete Course ----------

function delCourse(id)
{
	if (!canManage) return;

	if (confirm("Are you sure you want to delete this course?"))
	{
		api(baseUrl + "/delete/" + id, "DELETE")
		.then(data => {
			alert(data);
			show();
		})
		.catch(err => {
			alert("Delete issue: " + err);
		});
	}
}


// ---------- Student Enrollment ----------

function statusLabel(status)
{
	return status === "CONFIRMED" ? "Enrolled" : "Payment pending";
}

function statusClass(status)
{
	return status === "CONFIRMED" ? "confirmed" : "pending";
}

function enrollCell(c)
{
	let mine = myEnrollments.find(x => x.courseId === c.id);

	if (mine)
	{
		return "<span class='badge " + statusClass(mine.status) + "'>" + statusLabel(mine.status) + "</span>";
	}

	if (c.status === "Active" || c.status === "Upcoming")
	{
		return "<button class='action-btn' onclick='enrollCourse(" + c.id + ")'>Enroll</button>";
	}

	return "<span class='muted'>Not open</span>";
}

function loadMyCourses()
{
	return api(API_BASE + "/enrollments/my", "GET")
	.then(text => {

		if (text.startsWith("Error"))
		{
			alert(text);
			return;
		}

		myEnrollments = JSON.parse(text);
		showMyCourses();
	});
}

function showMyCourses()
{
	let body = document.getElementById("myCoursesBody");

	if (myEnrollments.length === 0)
	{
		body.innerHTML = "<tr><td colspan='7'>You have not enrolled in any course yet.</td></tr>";
		return;
	}

	let output = "";

	for (let i = 0; i < myEnrollments.length; i++)
	{
		let e = myEnrollments[i];

		output += "<tr>";
		output += "<td>" + safe(e.courseCode) + "</td>";
		output += "<td>" + safe(e.courseName) + "</td>";
		output += "<td>" + safe(e.courseInstructor) + "</td>";
		output += "<td>" + e.duration + " months</td>";
		output += "<td>₹" + Number(e.fees).toLocaleString("en-IN") + "</td>";
		output += "<td><span class='badge " + statusClass(e.status) + "'>" + statusLabel(e.status) + "</span></td>";

		if (e.status === "PENDING")
		{
			output += "<td><button class='action-btn cancel' onclick='cancelEnrollment(" + e.enrollmentId + ")'>Cancel</button></td>";
		}
		else
		{
			output += "<td><span class='muted'>-</span></td>";
		}

		output += "</tr>";
	}

	body.innerHTML = output;
}

function enrollCourse(courseId)
{
	if (!isStudent) return;

	if (confirm("Enroll in this course?"))
	{
		api(API_BASE + "/enrollments/enroll/" + courseId, "POST")
		.then(data => {
			alert(data);
			show();
		})
		.catch(err => {
			alert("Enroll issue: " + err);
		});
	}
}

function cancelEnrollment(id)
{
	if (confirm("Cancel this enrollment?"))
	{
		api(API_BASE + "/enrollments/" + id, "DELETE")
		.then(data => {
			alert(data);
			show();
		})
		.catch(err => {
			alert("Cancel issue: " + err);
		});
	}
}


// ---------- View Enrolled Students ----------

let studentsModal = document.getElementById("studentsModal");

function viewStudents(courseId)
{
	if (!canManage) return;

	let c = courses.find(x => x.id === courseId);

	api(API_BASE + "/enrollments/course/" + courseId, "GET")
	.then(text => {

		if (text.startsWith("Error"))
		{
			alert(text);
			return;
		}

		let list = JSON.parse(text);
		let body = document.getElementById("studentsBody");

		document.getElementById("studentsTitle").textContent =
			"Enrolled Students" + (c ? " - " + c.courseName : "");

		if (list.length === 0)
		{
			body.innerHTML = "<tr><td colspan='4'>No students enrolled yet.</td></tr>";
		}
		else
		{
			let output = "";

			for (let i = 0; i < list.length; i++)
			{
				output += "<tr>";
				output += "<td>" + safe(list[i].studentName) + "</td>";
				output += "<td>" + safe(list[i].studentEmail) + "</td>";
				output += "<td><span class='badge " + statusClass(list[i].status) + "'>" + statusLabel(list[i].status) + "</span></td>";
				output += "<td>" + safe(list[i].enrolledAt) + "</td>";
				output += "</tr>";
			}

			body.innerHTML = output;
		}

		studentsModal.classList.add("show");
	})
	.catch(err => {
		alert("Students issue: " + err);
	});
}

function closeStudents()
{
	studentsModal.classList.remove("show");
}

document.getElementById("studentsCloseBtn").addEventListener("click", closeStudents);

studentsModal.addEventListener("click", function(e){
	if (e.target === studentsModal) closeStudents();
});


// ---------- Admin: Add Teacher ----------

let teacherModal = document.getElementById("teacherModal");
let teacherForm = document.getElementById("teacherForm");
let teacherError = document.getElementById("teacherError");
let teacherSaveBtn = document.getElementById("teacherSaveBtn");

function openTeacherForm()
{
	teacherForm.reset();
	teacherError.textContent = "";
	teacherModal.classList.add("show");
	document.getElementById("teacherName").focus();
}

function closeTeacherForm()
{
	teacherModal.classList.remove("show");
}

addTeacherBtn.addEventListener("click", openTeacherForm);
document.getElementById("teacherCancelBtn").addEventListener("click", closeTeacherForm);

teacherForm.addEventListener("submit", function(event){

	event.preventDefault();

	if (role !== "ADMIN") return;

	let name = document.getElementById("teacherName").value.trim();
	let email = document.getElementById("teacherEmail").value.trim();
	let password = document.getElementById("teacherPassword").value;

	if (name === "")
	{
		teacherError.textContent = "Name should not be empty";
		return;
	}

	if (!email.match("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$"))
	{
		teacherError.textContent = "Please enter a valid email";
		return;
	}

	if (password.length < 6)
	{
		teacherError.textContent = "Password must be at least 6 characters";
		return;
	}

	teacherSaveBtn.disabled = true;

	api(API_BASE + "/admin/users", "POST", {
		name : name,
		email : email,
		password : password
	})
	.then(data => {

		if (data.startsWith("Registered"))
		{
			alert("Teacher account created. Share the email and temporary password with the teacher.");
			closeTeacherForm();
		}
		else
		{
			teacherError.textContent = data;
		}

		teacherSaveBtn.disabled = false;
	})
	.catch(err => {
		alert("Issue: " + err);
		teacherSaveBtn.disabled = false;
	});
});


// ---------- Modal Controls ----------

modal.addEventListener("click", function(e){
	if (e.target === modal) closeForm();
});

teacherModal.addEventListener("click", function(e){
	if (e.target === teacherModal) closeTeacherForm();
});

document.addEventListener("keydown", function(e){

	if (e.key === "Escape")
	{
		closeForm();
		closeTeacherForm();
		closeStudents();
	}
});


// ---------- Search and Filter ----------

let topSearch = document.querySelector(".topbar input");
let tableSearch = document.querySelector(".filters input");

topSearch.addEventListener("input", function(){
	tableSearch.value = topSearch.value;
	showTable();
});

tableSearch.addEventListener("input", function(){
	topSearch.value = tableSearch.value;
	showTable();
});

document.querySelector(".filters select").addEventListener("change", showTable);
