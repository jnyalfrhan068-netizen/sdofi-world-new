
export default async (request) => {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const allowedOrigin = process.env.ALLOWED_ORIGIN;
  const origin = request.headers.get("origin");

  if (allowedOrigin && origin !== allowedOrigin) {
    return new Response("Forbidden", { status: 403 });
  }

  try {
    const { feeling } = await request.json();

    const allowedFeelings = [
      "زعلانة 👐🏽",
      "معصبة منك 😠",
      "سعيدة 🙂‍↕️",
      "وحشتيني 💕",
      "أبي أكلمك 🫸🏻",
      "أبي حنانك 🙁",
      "أحبك 🧡",
      "محتاجتك 🥺",
      "أبي حضنك 🧸",
      "فيني كلام 💌",
      "نعسانة 💤",
      "أبي اهتمام 🎀"
    ];

    if (!allowedFeelings.includes(feeling)) {
      return new Response("Invalid feeling", { status: 400 });
    }

    const appId = process.env.ONESIGNAL_APP_ID;
    const apiKey = process.env.ONESIGNAL_REST_API_KEY;
    const targetId = process.env.ONESIGNAL_TARGET_SUBSCRIPTION_ID;

    if (!appId || !apiKey || !targetId) {
      return new Response("Server configuration missing", {
        status: 500
      });
    }

    const result = await fetch("https://api.onesignal.com/notifications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Key ${apiKey}`
      },
      body: JSON.stringify({
        app_id: appId,
        include_subscription_ids: [targetId],
        headings: { ar: "نبض سدفي 🧡" },
        contents: { ar: `سدفي اختارت: ${feeling}` }
      })
    });

    const data = await result.json();

    if (!result.ok || !data.id) {
      return new Response(JSON.stringify({ error: "Notification failed" }), {
        status: 502,
        headers: { "Content-Type": "application/json" }
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });

  } catch {
    return new Response("Server error", { status: 500 });
  }
};
