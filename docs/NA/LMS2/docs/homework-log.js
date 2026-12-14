(function () {
  "use strict";

  var PAGE_NAMES = {
    "homework_week1.html": "1주차 개인 과제",
    "homework_week2.html": "2주차 개인 과제",
    "homework_codex_field.html": "코덱스 협업 과제"
  };
  var isRedirectingToLogin = false;

  function parseUser(raw) {
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (error) {
      console.error("과제 로그 사용자 정보 해석 실패:", error);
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
      console.error("과제 로그 세션 정보 해석 실패:", error);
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
    // 서비스 종료로 인해 과제 클릭 로그 API 호출을 비활성화했습니다.
  }

  document.addEventListener("click", function (event) {
    var card = event.target.closest(".course-card, .mission-card");
    if (card) logHomeworkClick(card);
  });
})();
