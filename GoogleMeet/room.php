<?php
declare(strict_types=1);

$code = strtolower(trim((string)($_GET['code'] ?? '')));
if (!preg_match('/^[a-z0-9]{3}-[a-z0-9]{4}-[a-z0-9]{3}$/', $code)) {
    header('Location: index.php');
    exit;
}
$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
$host = $_SERVER['HTTP_HOST'] ?? 'localhost';
$dir = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/room.php')), '/');
$link = ($https ? 'https' : 'http') . '://' . $host . $dir . '/room.php?code=' . $code;
$e = static fn(string $s): string => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
?><!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= $e($code) ?> - Google Meet</title>
<link rel="stylesheet" href="assets/css/style.css">
</head>
<body data-page="room" data-code="<?= $e($code) ?>" data-link="<?= $e($link) ?>">

<!-- ================= LOBBY ================= -->
<section id="lobby">
  <header class="topbar">
    <a class="brand" href="index.php"><span><b>Google</b> Meet</span></a>
    <div class="top-right">
      <span class="clock" id="clock"></span>
      <button class="icon-btn" id="lobbySettingsBtn" title="Settings" aria-label="Settings"><span data-icon="settings"></span></button>
    </div>
  </header>
  <div class="lobby">
    <div>
      <div class="lobby-preview" id="lobbyPreview">
        <video id="lobbyVideo" autoplay playsinline muted></video>
        <div class="lobby-off hidden" id="lobbyOff">Camera is off</div>
        <div class="lobby-name" id="lobbyNameTag"></div>
        <div class="lobby-controls">
          <button class="round" id="lobbyMic" title="Turn off microphone (Ctrl + D)"><span data-icon="mic"></span></button>
          <button class="round" id="lobbyCam" title="Turn off camera (Ctrl + E)"><span data-icon="cam"></span></button>
        </div>
      </div>
      <div class="lobby-status" id="lobbyStatus"></div>
    </div>
    <div class="lobby-side">
      <h2>Ready to join?</h2>
      <div class="code"><?= $e($code) ?></div>
      <input type="text" class="field" id="lobbyName" maxlength="40" placeholder="Your name" aria-label="Your name">
      <div class="lobby-actions">
        <button class="btn btn-primary" id="joinNowBtn">Join now</button>
        <button class="btn btn-outline" id="presentNowBtn"><span data-icon="present"></span> Present</button>
      </div>
    </div>
  </div>
</section>

<!-- ================= MEETING ================= -->
<section class="meeting hidden" id="meeting">
  <div class="stage">
    <div class="grid-area" id="gridArea">
      <div class="rec-badge hidden" id="recBadge"><i></i> REC <span id="recTime">00:00</span></div>
      <div class="video-grid" id="videoGrid"></div>
      <div class="captions" id="captions"></div>
    </div>

    <aside class="drawer hidden" id="drawerInfo" aria-label="Meeting details">
      <div class="drawer-head"><span>Meeting details</span><button class="icon-btn" data-close-drawer aria-label="Close"><span data-icon="close"></span></button></div>
      <div class="drawer-body">
        <div class="info-block">
          <h4>Joining info</h4>
          <p id="infoUrl"><?= $e($link) ?></p>
          <button class="btn btn-outline" id="copyLinkBtn" style="margin-top:12px"><span data-icon="copy"></span> Copy joining link</button>
          <h4>Meeting code</h4>
          <p style="font-size:18px;color:var(--text)"><?= $e($code) ?></p>
          <h4>Share this meeting</h4>
          <p>Send the joining link or the meeting code to the people you want to meet with. They can enter the code on the Google Meet home page to join.</p>
        </div>
      </div>
    </aside>

    <aside class="drawer hidden" id="drawerPeople" aria-label="People">
      <div class="drawer-head"><span>People</span><button class="icon-btn" data-close-drawer aria-label="Close"><span data-icon="close"></span></button></div>
      <div class="drawer-body">
        <button class="btn btn-outline" id="addOthersBtn" style="width:100%;justify-content:center;margin-top:4px"><span data-icon="addPerson"></span> Add others (Copy link)</button>
        <input type="text" class="field" id="peopleSearch" placeholder="Search for people" style="margin-top:14px" aria-label="Search for people">
        <div class="people-head"><span>In call <span class="badge" id="peopleBadge">0</span></span></div>
        <div id="peopleList"></div>
      </div>
    </aside>

    <aside class="drawer hidden" id="drawerChat" aria-label="In-call messages">
      <div class="drawer-head"><span>In-call messages</span><button class="icon-btn" data-close-drawer aria-label="Close"><span data-icon="close"></span></button></div>
      <div class="chat-list" id="chatList"></div>
      <div class="chat-foot">
        <div class="quick-emojis" id="quickEmojis">
          <button data-e="👍">👍</button><button data-e="👏">👏</button><button data-e="❤️">❤️</button><button data-e="🎉">🎉</button><button data-e="😂">😂</button><button data-e="👋">👋</button>
        </div>
        <form class="chat-input" id="chatForm" autocomplete="off">
          <input type="text" id="chatInput" placeholder="Send a message" maxlength="1000" aria-label="Message">
          <button class="icon-btn" type="submit" aria-label="Send" style="width:36px;height:36px"><span data-icon="send"></span></button>
        </form>
      </div>
    </aside>
  </div>

  <div class="controls">
    <div class="left"><span class="meet-code" id="clock2"></span><span style="color:var(--line)">|</span><span class="meet-code"><?= $e($code) ?></span></div>
    <div class="center">
      <button class="ctrl" id="micBtn" title="Turn off microphone (Ctrl + D)" aria-label="Microphone"><span data-icon="mic"></span></button>
      <button class="ctrl" id="camBtn" title="Turn off camera (Ctrl + E)" aria-label="Camera"><span data-icon="cam"></span></button>
      <button class="ctrl" id="ccBtn" title="Turn on captions (C)" aria-label="Captions"><span data-icon="cc"></span></button>
      <div class="react-anchor">
        <button class="ctrl" id="reactBtn" title="Send a reaction" aria-label="Reactions"><span data-icon="emoji"></span></button>
        <div class="react-pop hidden" id="reactPop">
          <button data-e="💖" title="Love">💖</button><button data-e="👍" title="Thumbs up">👍</button><button data-e="🎉" title="Celebrate">🎉</button><button data-e="👏" title="Applause">👏</button><button data-e="😂" title="Laugh">😂</button><button data-e="😮" title="Surprised">😮</button><button data-e="😢" title="Sad">😢</button><button data-e="🤔" title="Thinking">🤔</button><button data-e="👎" title="Thumbs down">👎</button>
        </div>
      </div>
      <button class="ctrl" id="screenBtn" title="Present now" aria-label="Present now"><span data-icon="present"></span></button>
      <button class="ctrl" id="handBtn" title="Raise hand" aria-label="Raise hand"><span data-icon="hand"></span></button>
      <button class="ctrl" id="recBtn" title="Record meeting" aria-label="Record meeting"><span data-icon="record"></span></button>
      <button class="ctrl" id="settingsBtn" title="Settings" aria-label="Settings"><span data-icon="settings"></span></button>
      <button class="ctrl leave" id="leaveBtn" title="Leave call" aria-label="Leave call"><span data-icon="phone"></span></button>
    </div>
    <div class="right">
      <button class="ctrl plain" id="infoBtn" title="Meeting details" aria-label="Meeting details"><span data-icon="info"></span></button>
      <button class="ctrl plain" id="peopleBtn" title="People" aria-label="People"><span data-icon="people"></span><span class="count hidden" id="peopleCount">0</span></button>
      <button class="ctrl plain" id="chatBtn" title="Chat with everyone" aria-label="Chat"><span data-icon="chat"></span><span class="count hidden" id="chatCount">0</span></button>
    </div>
  </div>
</section>

<!-- ================= EXIT ================= -->
<section class="hidden" id="exitScreen">
  <header class="topbar"><a class="brand" href="index.php"><span><b>Google</b> Meet</span></a></header>
  <div class="exit">
    <h1>You left the meeting</h1>
    <div class="btns">
      <button class="btn btn-outline" id="rejoinBtn">Rejoin</button>
      <button class="btn btn-primary" id="homeBtn">Return to home screen</button>
    </div>
    <div class="feedback">
      <h3>How was the audio and video quality?</h3>
      <p>Your feedback helps improve Google Meet</p>
      <div class="stars" id="stars">
        <button class="star" data-v="1" title="Very Poor" aria-label="Very Poor"><span data-icon="star"></span></button>
        <button class="star" data-v="2" title="Poor" aria-label="Poor"><span data-icon="star"></span></button>
        <button class="star" data-v="3" title="Average" aria-label="Average"><span data-icon="star"></span></button>
        <button class="star" data-v="4" title="Good" aria-label="Good"><span data-icon="star"></span></button>
        <button class="star" data-v="5" title="Excellent" aria-label="Excellent"><span data-icon="star"></span></button>
      </div>
      <div class="star-label" id="starLabel"></div>
      <div class="thanks hidden" id="thanks">Thank you for your feedback!</div>
    </div>
    <div class="countdown">Returning to the home screen in <b id="countdown">60</b> seconds</div>
  </div>
</section>

<div class="float-layer" id="floatLayer"></div>

<script src="assets/js/settings.js"></script>
<script src="assets/js/signaling.js"></script>
<script src="assets/js/webrtc.js"></script>
<script src="assets/js/app.js"></script>
</body>
</html>
