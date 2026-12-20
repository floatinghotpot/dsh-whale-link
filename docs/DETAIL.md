## Remote access, two-way voice — talk to your agent like a person

WhaleLink lets you reach your agent from your phone or a browser. This plugin is the computer side: it connects the DSH running on this computer to your WhaleLink account so the WhaleLink app can reach it.

## Use it with the WhaleLink app

1. **Install this plugin** from DSH's **Plugins** page.
2. **Install the WhaleLink app** on your phone. Search for **鲸语通** or **WhaleLink** in Google Play, the Apple App Store, or the Xiaomi, vivo, OPPO, or Honor app stores. You can also download the APK from https://rdsh.cn.
3. **Pair this computer.** In DSH, open **Settings → WhaleLink** and click **Scan to connect**. In the WhaleLink app, open **Remote Agents → Scan to add** and scan the QR code.

After pairing, open the WhaleLink app's host list and tap this computer. Talk or type to the agent as usual. Voice input and read-aloud are provided by the WhaleLink app.

You can also join with a token: on WhaleLink's web portal, choose **Add host**, copy the **server URL** and **auth token**, paste them into the panel, and click **Connect**.

The connection recovers by itself. While DSH is running, you do not usually need to open this panel.

## Panel controls

- **Disconnect** pauses the connection and keeps the binding; **Connect** resumes it.
- **Revoke** removes the binding from this computer and asks WhaleLink to revoke the host.
- **Access code** adds an optional password that must be entered before reaching this computer.
- The panel also shows whether the connection is connected, reconnecting, or managed by another program on this computer.

## Requirements

- DSH `0.2.2-rc.2` or newer.
- A WhaleLink account.

## Note

If you have the old package `dsh-web-remote`, remove it first — the two packages cannot share a DSH profile.
