<?php
declare(strict_types=1);
?><!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Google Meet</title>
<link rel="stylesheet" href="assets/css/style.css">
</head>
<body data-page="home">

<header class="topbar">
  <a class="brand" href="index.php">
    <svg class="brand-logo" viewBox="0 0 48 48"><path fill="#00832d" d="M6 30h12v12H10a4 4 0 0 1-4-4z"/><path fill="#0066da" d="M6 18v12h12V18z"/><path fill="#e94235" d="M18 6H10a4 4 0 0 0-4 4v8h12z"/><path fill="#2684fc" d="M18 18h14v12H18z"/><path fill="#00ac47" d="M32 18v12l10 8V10z"/><path fill="#ffba00" d="M18 6h18a4 4 0 0 1 4 4l-8 8H18z"/><path fill="#00832d" d="M18 30h14l8 8a4 4 0 0 1-4 4H18z"/></svg>
    <span><b>Google</b> Meet</span>
  </a>
  <div class="top-right">
    <span class="clock" id="clock"></span>
    <div class="menu-wrap">
      <button class="icon-btn" id="helpBtn" title="Help and support" aria-label="Help and support"><span data-icon="help"></span></button>
      <div class="dropdown hidden" id="helpMenu">
        <button class="item" id="shortcutsItem"><span data-icon="keyboard"></span> Keyboard shortcuts</button>
        <button class="item" id="feedbackItem"><span data-icon="feedback"></span> Report feedback</button>
      </div>
    </div>
    <button class="icon-btn" id="settingsBtn" title="Settings" aria-label="Settings"><span data-icon="settings"></span></button>
    <div class="menu-wrap">
      <button class="icon-btn" id="profileBtn" title="Profile" aria-label="Profile"><span class="avatar" id="avatarTop">G</span></button>
      <div class="dropdown profile-card hidden" id="profileMenu">
        <span class="avatar lg" id="avatarBig">G</span>
        <div id="profileName" style="font-size:18px">Google User</div>
        <input type="text" id="nameInput" maxlength="40" placeholder="Display name" aria-label="Display name">
        <button class="btn btn-primary" id="saveNameBtn">Save Name</button>
      </div>
    </div>
  </div>
</header>

<main class="hero">
  <section>
    <h1>Video calls and meetings for everyone</h1>
    <p class="sub">Connect, collaborate, and celebrate from anywhere with Google Meet</p>
    <div class="join-row">
      <div class="menu-wrap">
        <button class="btn btn-primary" id="newMeetingBtn"><span data-icon="video"></span> New meeting</button>
        <div class="dropdown new-menu hidden" id="newMenu">
          <button class="item" id="laterItem"><span data-icon="link"></span> Create a meeting for later</button>
          <button class="item" id="instantItem"><span data-icon="plus"></span> Start an instant meeting</button>
        </div>
      </div>
      <div class="join-input">
        <span data-icon="keyboard"></span>
        <input type="text" id="codeInput" placeholder="Enter a code or link" autocomplete="off" aria-label="Meeting code or link">
      </div>
      <button class="btn btn-text" id="joinBtn" disabled>Join</button>
    </div>
    <div class="join-error" id="joinError" role="alert"></div>
    <div class="divider"></div>
    <div class="note" style="margin:0">Your name in meetings: <b id="nameHint">Google User</b></div>
  </section>

  <section class="carousel" id="carousel">
    <div class="carousel-viewport">
      <button class="icon-btn" id="prevSlide" aria-label="Previous"><span data-icon="chevL"></span></button>
      <div class="slides">
        <div class="slide active">
          <div class="slide-art" style="background:#1d3a5f"><span data-icon="shield" style="color:#8ab4f8"></span></div>
          <h3>Get a link you can share</h3>
          <p>Click <b>New meeting</b> to get a link you can send to people you want to meet with</p>
        </div>
        <div class="slide">
          <div class="slide-art" style="background:#1f4a35"><span data-icon="people" style="color:#81c995"></span></div>
          <h3>See everyone together</h3>
          <p>To make meetings as useful as possible, see everyone in a flexible grid layout</p>
        </div>
        <div class="slide">
          <div class="slide-art" style="background:#4d3b17"><span data-icon="lock" style="color:#fdd663"></span></div>
          <h3>Your meeting is safe</h3>
          <p>Only people invited with the meeting code can join. Calls are sent peer-to-peer between participants</p>
        </div>
      </div>
      <button class="icon-btn" id="nextSlide" aria-label="Next"><span data-icon="chevR"></span></button>
    </div>
    <div class="dots" id="dots"></div>
  </section>
</main>

<script src="assets/js/settings.js"></script>
<script src="assets/js/app.js"></script>
</body>
</html>
