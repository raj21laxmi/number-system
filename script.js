const choiceSelect = document.getElementById("choice-select");
const numberInput = document.getElementById("number-input");
const opTitle = document.getElementById("op-title");
const opDesc = document.getElementById("op-desc");
const opExample = document.getElementById("op-example");
const opExpected = document.getElementById("op-expected");
const form = document.getElementById("tool-form");
const resultPanel = document.getElementById("result-panel");
const resultContent = document.getElementById("result-content");
const resultMeta = document.getElementById("result-meta");
const errorBox = document.getElementById("error-box");
const menuList = document.getElementById("menu-list");
const clearBtn = document.getElementById("clear-btn");
const useExampleBtn = document.getElementById("use-example");
const copyBtn = document.getElementById("copy-btn");
const explainBtn = document.getElementById("explain-btn");

// Operation definitions (improved wording)
const OPS = {
  "1": { title: "DigitCount", desc: "Count digits. 0 counts as 1 digit.", example: "156", expected: "Count of digits in 156 is: 3" },
  "2": { title: "SeparateDigits", desc: "Show each digit (last → first). Useful for digit-wise checks.", example: "154", expected: "4 5 1 (display vertically)" },
  "3": { title: "ReverseDigit", desc: "Reverse the digits (removes leading zeros after reverse).", example: "120", expected: "Reverse of 120 is: 21" },
  "4": { title: "Palindrome", desc: "Check whether the number reads the same backwards.", example: "121", expected: "121 is Palindrone number" },
  "5": { title: "Perfect Number", desc: "Sum of proper divisors equals the number (e.g., 6, 28).", example: "28", expected: "28 is Perfect number" },
  "6": { title: "Armstrong", desc: "Sum of each digit^n equals the number (n = number of digits).", example: "153", expected: "153 is Armstrong number" },
  "7": { title: "Product Of Digits", desc: "Multiply digits (if any digit is 0 result is 0).", example: "254", expected: "Product of digits in 254 is: 40" },
  "8": { title: "Sum Of Digits", desc: "Sum of all digits (absolute value).", example: "254", expected: "Sum of digits in 254 is: 11" },
  "9": { title: "Spy Number", desc: "Spy if sum of digits == product of digits.", example: "1124", expected: "1124 is Spy number (sum 8 = product 8)" },
  "10": { title: "Factorial", desc: "Factorial of the absolute value (0! = 1).", example: "5", expected: "Factorial of 5 is: 120" },
  "11": { title: "Strong Number", desc: "Number equals sum of factorials of digits (example 145).", example: "145", expected: "145 is Strong number" },
  "12": { title: "Harshad / Niven", desc: "Number divisible by sum of its digits.", example: "18", expected: "18 is Harshad Number" },
  "13": { title: "Neon", desc: "Sum of digits of square equals the number (9 → 9^2=81 → 8+1=9).", example: "9", expected: "9 is Neon number" }
};

// menu clicks
menuList.querySelectorAll("li").forEach(li => {
  li.addEventListener("click", () => {
    const op = li.getAttribute("data-op");
    choiceSelect.value = op;
    showOperation(op);
    menuList.querySelectorAll("li").forEach(n => n.classList.remove("active"));
    li.classList.add("active");
  });
});

choiceSelect.addEventListener("change", () => showOperation(choiceSelect.value));

function showOperation(op) {
  if (!op || !OPS[op]) {
    opTitle.textContent = "Operation description";
    opDesc.textContent = "Select an operation to see a concise description, example and expected output.";
    opExample.textContent = "—";
    opExpected.textContent = "—";
    return;
  }
  opTitle.textContent = `${OPS[op].title} (Option ${op})`;
  opDesc.textContent = OPS[op].desc;
  opExample.textContent = OPS[op].example;
  opExpected.textContent = OPS[op].expected;
}

useExampleBtn.addEventListener("click", () => {
  const ex = opExample.textContent;
  if (ex && ex !== "—") {
    numberInput.value = ex;
  }
});

explainBtn.addEventListener("click", () => {
  alert(`${opTitle.textContent}\n\n${opDesc.textContent}\n\nExample: ${opExample.textContent}\nOutput: ${opExpected.textContent}`);
});

clearBtn.addEventListener("click", () => {
  numberInput.value = "";
  choiceSelect.value = "";
  showOperation(null);
  resultPanel.classList.add("hidden");
  errorBox.classList.add("hidden");
  menuList.querySelectorAll("li").forEach(n => n.classList.remove("active"));
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  resultPanel.classList.add("hidden");
  errorBox.classList.add("hidden");
  resultContent.textContent = "";
  resultMeta.textContent = "";

  const numberValue = numberInput.value;
  const choiceValue = choiceSelect.value;
  if (!choiceValue) { showError("Please select an operation."); return; }
  if (numberValue === "") { showError("Please enter an integer."); return; }

  try {
    const resp = await fetch("https://rajlaxmi21.pythonanywhere.com/api/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ number: numberValue, choice: choiceValue })
    });
    const data = await resp.json();
    if (!resp.ok) { showError(data.error || "Server error"); return; }

    const msg = data.message || "";
    if (choiceValue === "2") {
      // show digits vertically if separate-digits
      const after = msg.split(":").slice(1).join(":").trim();
      if (after) {
        const parts = after.split(/\s+/).filter(Boolean);
        resultContent.textContent = parts.join("\n");
      } else resultContent.textContent = msg;
    } else {
      resultContent.textContent = msg;
    }

    resultMeta.textContent = `Input: ${data.input} — Operation: ${data.choice}`;
    resultPanel.classList.remove("hidden");
    resultPanel.scrollIntoView({ behavior: "smooth", block: "center" });
  } catch (err) {
    showError(err.message || "Network error");
  }
});

copyBtn.addEventListener("click", () => {
  const text = resultContent.textContent || "";
  if (!text) return;
  navigator.clipboard.writeText(text).then(() => {
    copyBtn.textContent = "Copied!";
    setTimeout(() => copyBtn.textContent = "Copy", 1200);
  }).catch(() => showError("Copy failed"));
});

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove("hidden");
  errorBox.scrollIntoView({ behavior: "smooth", block: "center" });
}

// ---------- page entrance animations (small) ----------
(function pageIntro() {
  // fade in main panels
  document.querySelectorAll('.brand, .intro, .menu-panel, .work-panel').forEach((el, i) => {
    el.style.animationDelay = `${i * 80}ms`;
    el.classList.add('fade-in');
  });

  // stagger menu items
  const items = Array.from(document.querySelectorAll('.menu-list li'));
  items.forEach((li, idx) => {
    setTimeout(() => li.classList.add('show'), 110 + idx * 70);
  });

  // small focus on first menu item (optional)
  setTimeout(() => {
    const first = document.querySelector('.menu-list li');
    if (first) first.classList.add('active');
  }, 900);
})();

/* ---------- ripple effect on buttons ---------- */
document.addEventListener('click', function (e) {
  const b = e.target.closest('button');
  if (!b) return;
  const rect = b.getBoundingClientRect();
  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  ripple.style.left = (e.clientX - rect.left) + 'px';
  ripple.style.top = (e.clientY - rect.top) + 'px';
  ripple.style.width = ripple.style.height = Math.max(rect.width, rect.height) + 'px';
  b.appendChild(ripple);
  setTimeout(() => ripple.remove(), 700);
});

/* ---------- copy feedback (already had copyBtn) ---------- */
const copyBtnEl = document.getElementById('copy-btn');
if (copyBtnEl) copyBtnEl.addEventListener('click', async () => {
  const text = document.getElementById('result-content').textContent || '';
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    copyBtnEl.classList.add('copy-ok');
    copyBtnEl.textContent = 'Copied';
    setTimeout(() => { copyBtnEl.classList.remove('copy-ok'); copyBtnEl.textContent = 'Copy'; }, 1200);
  } catch (err) {
    copyBtnEl.textContent = 'Fail';
    setTimeout(() => copyBtnEl.textContent = 'Copy', 1200);
  }
});

/* ---------- quick demo button fills form and runs it ---------- */
const quickDemo = document.getElementById('quick-demo');
if (quickDemo) quickDemo.addEventListener('click', () => {
  document.getElementById('number-input').value = '153';
  document.getElementById('choice-select').value = '6'; // Armstrong
  // optional: trigger change to show operation card
  const evt = new Event('change');
  document.getElementById('choice-select').dispatchEvent(evt);
});

/* ---------- small parallax on mousemove for blobs (if blobs exist) ---------- */
(function blobParallax() {
  const bg = document.querySelector('.bg-anim');
  if (!bg) return;
  window.addEventListener('mousemove', (e) => {
    const cx = e.clientX / window.innerWidth - 0.5;
    const cy = e.clientY / window.innerHeight - 0.5;
    bg.style.transform = `translate(${cx * 6}px, ${cy * 6}px)`;
  }, { passive: true });
})();

// init
showOperation(null);

