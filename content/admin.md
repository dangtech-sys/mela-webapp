---
title: "Admin"
---

<h2>Admin Dashboard</h2>
<form id="admin-login" style="display:flex; gap:8px; align-items:flex-end; margin: 12px 0;">
  <div><label>Username</label><br/><input id="admin-user" /></div>
  <div><label>Password</label><br/><input id="admin-pass" type="password" /></div>
  <button type="submit">Login</button>
  <button type="button" id="logout-btn">Logout</button>
  <span id="login-status" style="margin-left:8px;"></span>
</form>

<h3>Appointments</h3>
<ul id="admin-list" style="list-style:none; padding-left:0;"></ul>

<script src="/assets/js/admin.js"></script>
