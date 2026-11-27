export class FreeAiClient {
  constructor(endpoint = "/api/chat") {
    this.endpoint = endpoint;
  }

  async sendMessage(message) {
    const res = await fetch(this.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });
    if (!res.ok) {
      throw new Error(`Request failed with status ${res.status}`);
    }
    return res.json();
  }
}
