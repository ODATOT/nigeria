(function () {
  "use strict";

  var PAGE_NAMES = {
    "homework_week1.html": "Week 1 individual homework",
    "homework_week2.html": "Week 2 individual homework",
    "homework_codex_field.html": "Codex teamwork assignment"
  };
  var isRedirectingToLogin = false;

  function parseUser(raw) {
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (error) {
      console.error("Homework log: failed to read user info:", error);
      return null;
    }
  }

  function getValidSessionUser() {
    var sessionRaw = localStorage.getItem("currentUserSession");
    if (!sessionRaw) return null;

    try {
      var session = JSON.parse(sessionRaw);
      var expiresAt = Number(session.expiresAt || 0);
      if (!Number.isFinite(expiresAt) || Date.now() >= expiresAt) return null;

      var user = parseUser(session.value);
      var studentId = user && String(user.studentId || user.id || "").trim();
      return studentId ? user : null;
    } catch (error) {
      console.error("Homework log: failed to read session info:", error);
      return null;
    }
  }

  function clearLoginSession() {
    document.cookie = "currentUser=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT; SameSite=Lax";
    localStorage.removeItem("currentUserSession");
    localStorage.removeItem("currentUser");
    sessionStorage.removeItem("lmsLoginSessionId");
  }

  function requireValidLoginSession() {
    var user = getValidSessionUser();
    if (user) return user;

    clearLoginSession();
    if (!isRedirectingToLogin) {
      isRedirectingToLogin = true;
      window.location.replace("login/login.html");
    }
    return null;
  }

  function makeEventId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return "homework_" + window.crypto.randomUUID();
    }
    return "homework_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 12);
  }

  function getSessionId() {
    var key = "lmsLoginSessionId";
    var sessionId = sessionStorage.getItem(key);
    if (!sessionId) {
      sessionId = "session_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 12);
      sessionStorage.setItem(key, sessionId);
    }
    return sessionId;
  }

  function getMission(card) {
    var idNode = card.querySelector(".mission-id, .course-thumb span");
    var titleNode = card.querySelector(".course-title, h3");
    var missionId = idNode ? idNode.textContent.trim() : "";
    var missionTitle = titleNode ? titleNode.textContent.trim() : "";

    if (missionTitle.indexOf(missionId + ".") === 0) {
      missionTitle = missionTitle.substring(missionId.length + 1).trim();
    }

    return { id: missionId, title: missionTitle };
  }

  function pageName() {
    var fileName = window.location.pathname.split("/").pop();
    return PAGE_NAMES[fileName] || document.title;
  }

  function logHomeworkClick(card) {
    var user = requireValidLoginSession();
    if (!user) return;
    // Homework click logging API disabled after course completion.
  }

  document.addEventListener("click", function (event) {
    var card = event.target.closest(".course-card, .mission-card");
    if (card) logHomeworkClick(card);
  });
})();
