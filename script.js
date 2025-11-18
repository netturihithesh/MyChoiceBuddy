// script.js — MyChoiceBuddy

document.getElementById("findPhonesBtn").addEventListener("click", async () => {
  const minBudget = parseInt(document.getElementById("minBudget").value) || 0;
  const maxBudget = parseInt(document.getElementById("maxBudget").value) || Infinity;

  const selectedPreferences = Array.from(
    document.querySelectorAll(".preferences input:checked")
  ).map((el) => el.value);

  const phoneList = document.getElementById("phoneList");
  phoneList.innerHTML = "<p>Loading recommendations...</p>";

  try {
    const res = await fetch("data/phones.json");
    const phones = await res.json();

    // Filter phones within budget range
    const filtered = phones.filter((p) => p.price >= minBudget && p.price <= maxBudget);

    if (filtered.length === 0) {
      phoneList.innerHTML = "<p>No phones found within this budget range.</p>";
      return;
    }

    // Score phones based on preferences
    filtered.forEach((p) => {
      let score = 0;

      if (selectedPreferences.includes("camera")) score += p.camera;
      if (selectedPreferences.includes("battery")) score += p.battery;
      if (selectedPreferences.includes("display")) score += p.display;
      if (selectedPreferences.includes("multimedia")) score += p.multimedia;
      if (selectedPreferences.includes("osExperience")) score += p.osExperience;
      if (selectedPreferences.includes("performance")) score += (p.antutu || 0) / 100000;

      p.finalScore = score;
    });

    // Sort phones by score descending
    const sorted = filtered.sort((a, b) => b.finalScore - a.finalScore).slice(0, 6);

    // Display results
    phoneList.innerHTML = "";
    sorted.forEach((phone) => {
      const card = document.createElement("div");
      card.className = "phone-card";

      card.innerHTML = `
        <img src="${phone.image}" alt="${phone.model}" />
        <h3>${phone.brand} ${phone.model}</h3>
        <p><strong>Price:</strong> ₹${phone.price.toLocaleString()}</p>
        <p><strong>Camera:</strong> ${phone.camera}/10</p>
        <p><strong>Battery:</strong> ${phone.battery}/10</p>
        <p><strong>Display:</strong> ${phone.display}/10</p>
        <p><strong>Multimedia:</strong> ${phone.multimedia}/10</p>
        <p><strong>OS Experience:</strong> ${phone.osExperience}/10</p>
        <p><strong>AnTuTu Score:</strong> ${phone.antutu?.toLocaleString() || "N/A"}</p>
        <p><strong>OS Updates:</strong> ${phone.osUpdates} years</p>
        <a href="${phone.url}" target="_blank">View Details</a>
      `;

      phoneList.appendChild(card);
    });
  } catch (err) {
    console.error(err);
    phoneList.innerHTML = "<p>Failed to load phone data. Please try again.</p>";
  }
});
