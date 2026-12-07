const isLocalDev = location.protocol === "file:" ||
	((location.hostname === "localhost" || location.hostname === "127.0.0.1") && location.port !== "8080");

const API_BASE = isLocalDev ? "http://localhost:8080" : "";