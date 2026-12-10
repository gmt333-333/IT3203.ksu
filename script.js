/* ==========================================================================
   IT 3203 Project Milestone #3 - Single External JavaScript File (script.js)
   Author: George Miley
   Description: Manages responsive mobile navigation toggle across all pages
   and controls the 10-question self-assessment quiz timer, grading, and reset.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
    /* ----------------------------------------------------------------------
       PART 1: Responsive Mobile Navigation Menu Toggle
       ---------------------------------------------------------------------- */
    const menuToggle = document.getElementById("mobile-menu-toggle");
    const navMenu = document.getElementById("main-nav-menu");

    if (menuToggle && navMenu) {
        menuToggle.addEventListener("click", function () {
            const isExpanded = navMenu.classList.toggle("open");
            menuToggle.setAttribute("aria-expanded", String(isExpanded));
            menuToggle.textContent = isExpanded ? "Close" : "Menu";
        });
    }

    /* ----------------------------------------------------------------------
       PART 2: Quiz Timer, Instant Grading & Reset Logic (Active on quiz.html)
       ---------------------------------------------------------------------- */
    const quizForm = document.getElementById("web-quiz-form");
    if (!quizForm) {
        return; // Exit quietly on non-quiz pages
    }

    const timerDisplay = document.getElementById("quiz-timer");
    const submitBtn = document.getElementById("submit-quiz-btn");
    const resetBtn = document.getElementById("reset-quiz-btn");
    const resultsSummary = document.getElementById("quiz-results-summary");

    const TOTAL_SECONDS = 600; // 10 minutes
    let remainingSeconds = TOTAL_SECONDS;
    let timerInterval = null;
    let quizSubmitted = false;

    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
    }

    function startTimer() {
        clearInterval(timerInterval);
        remainingSeconds = TOTAL_SECONDS;
        if (timerDisplay) {
            timerDisplay.textContent = formatTime(remainingSeconds);
        }

        timerInterval = setInterval(function () {
            if (quizSubmitted) {
                clearInterval(timerInterval);
                return;
            }
            remainingSeconds -= 1;
            if (timerDisplay) {
                timerDisplay.textContent = formatTime(Math.max(0, remainingSeconds));
            }
            if (remainingSeconds <= 0) {
                clearInterval(timerInterval);
                gradeQuiz(true);
            }
        }, 1000);
    }

    function setFeedback(questionNumber, isCorrect, userText, correctText) {
        const box = document.getElementById("feedback-q" + questionNumber);
        if (!box) return;
        box.className = "question-feedback " + (isCorrect ? "correct" : "incorrect");
        box.innerHTML =
            "Score: " + (isCorrect ? "1/1" : "0/1") +
            " | Result: " + (isCorrect ? "Correct" : "Incorrect") +
            "<br>Your Answer: " + userText +
            "<br>Correct Answer: " + correctText;
    }

    function gradeQuiz(autoSubmitted) {
        if (quizSubmitted) return;
        quizSubmitted = true;
        clearInterval(timerInterval);
        if (submitBtn) {
            submitBtn.disabled = true;
        }

        const elapsedSeconds = TOTAL_SECONDS - Math.max(0, remainingSeconds);
        let score = 0;

        // Question 1: Fill-in-the-blank (DNS)
        const q1Raw = (document.getElementById("q1").value || "").trim();
        const q1Norm = q1Raw.toLowerCase();
        const q1Correct = q1Norm === "dns" || q1Norm === "domain name system";
        if (q1Correct) score += 1;
        setFeedback(1, q1Correct, q1Raw || "(No answer)", "DNS (Domain Name System)");

        // Question 2: Fill-in-the-blank (Anchor / Fragment)
        const q2Raw = (document.getElementById("q2").value || "").trim();
        const q2Norm = q2Raw.toLowerCase();
        const q2Correct = q2Norm === "anchor" || q2Norm === "anchors" || q2Norm === "fragment" || q2Norm === "fragment identifier";
        if (q2Correct) score += 1;
        setFeedback(2, q2Correct, q2Raw || "(No answer)", "Anchor (or Fragment Identifier)");

        // Questions 3 to 8: Single-choice radio questions
        const radioAnswers = {
            3: { correct: "URL, HTTP, and HTML", label: "URL, HTTP, and HTML" },
            4: { correct: "Design time", label: "At design time as pre-written HTML files" },
            5: { correct: "Port 80", label: "Port 80" },
            6: { correct: "usg", label: "usg (in kennesaw.view.usg.edu)" },
            7: { correct: "Renders it identically to static HTML", label: "Renders the returned HTML identically to a static file" },
            8: { correct: "ICANN and IANA", label: "ICANN and IANA" }
        };

        for (let qNum = 3; qNum <= 8; qNum++) {
            const selected = quizForm.querySelector('input[name="q' + qNum + '"]:checked');
            const userVal = selected ? selected.value : "(No selection)";
            const isCorrect = selected && selected.value === radioAnswers[qNum].correct;
            if (isCorrect) score += 1;
            setFeedback(qNum, isCorrect, userVal, radioAnswers[qNum].label);
        }

        // Question 9: Multi-selection checkboxes (Dynamic Web)
        const q9Checked = Array.from(quizForm.querySelectorAll('input[name="q9"]:checked')).map(function (el) {
            return el.value;
        });
        const q9Expected = ["Run-time assembly", "Server-side languages"];
        const q9Correct =
            q9Checked.length === q9Expected.length &&
            q9Expected.every(function (val) { return q9Checked.includes(val); });
        if (q9Correct) score += 1;
        setFeedback(
            9,
            q9Correct,
            q9Checked.length ? q9Checked.join(", ") : "(No selection)",
            "Assembled at run time (on the fly); Uses server-side languages such as PHP, Java, .NET, or Python"
        );

        // Question 10: Multi-selection checkboxes (HTTP Intermediaries & Features)
        const q10Checked = Array.from(quizForm.querySelectorAll('input[name="q10"]:checked')).map(function (el) {
            return el.value;
        });
        const q10Expected = ["Caching", "Load balancing", "Human-readable"];
        const q10Correct =
            q10Checked.length === q10Expected.length &&
            q10Expected.every(function (val) { return q10Checked.includes(val); });
        if (q10Correct) score += 1;
        setFeedback(
            10,
            q10Correct,
            q10Checked.length ? q10Checked.join(", ") : "(No selection)",
            "Caching responses; Load balancing across servers; Human-readable protocol messages"
        );

        // Display overall results summary
        const percentage = Math.round((score / 10) * 100);
        const passed = percentage >= 70;
        if (resultsSummary) {
            resultsSummary.className = "results-summary " + (passed ? "pass" : "fail");
            resultsSummary.innerHTML =
                "<h3>Overall Result: " + (passed ? "PASS" : "FAIL") + " (" + percentage + "%)</h3>" +
                "<p><strong>Total Score:</strong> " + score + " out of 10" +
                (autoSubmitted ? " (Auto-submitted when 10:00 timer expired)" : "") + "</p>" +
                "<p><strong>Time Spent:</strong> " + formatTime(elapsedSeconds) + "</p>" +
                "<p>Review the color-coded feedback cards below each question for item-by-item results.</p>";
            resultsSummary.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
    }

    quizForm.addEventListener("submit", function (event) {
        event.preventDefault();
        gradeQuiz(false);
    });

    if (resetBtn) {
        resetBtn.addEventListener("click", function () {
            quizForm.reset();
            quizSubmitted = false;
            if (submitBtn) {
                submitBtn.disabled = false;
            }
            if (resultsSummary) {
                resultsSummary.className = "results-summary";
                resultsSummary.innerHTML = "";
            }
            for (let i = 1; i <= 10; i++) {
                const box = document.getElementById("feedback-q" + i);
                if (box) {
                    box.className = "question-feedback";
                    box.innerHTML = "";
                }
            }
            startTimer();
        });
    }

    startTimer();
});
