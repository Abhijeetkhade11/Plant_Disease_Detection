document.addEventListener("DOMContentLoaded", () => {
    const fileInput = document.getElementById("file-upload");
    if (!fileInput) return; // Not on the recognition page

    const dropZone = document.getElementById("drop-zone");
    const uploadWrapper = document.getElementById("upload-wrapper");
    const previewContainer = document.getElementById("preview-container");
    const previewImage = document.getElementById("preview-image");
    const predictBtn = document.getElementById("predict-btn");
    
    const terminalLoader = document.getElementById("terminal-loader");
    const terminalOutput = document.getElementById("terminal-output");
    const terminalProgress = document.getElementById("terminal-progress");
    const scanLine = document.getElementById("scan-line");
    
    const resultBox = document.getElementById("result-box");
    const resultText = document.getElementById("result-text");
    const statusBadge = document.getElementById("status-badge");

    let selectedFile = null;

    // Drag & Drop visual effects
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = 'var(--primary-neon)';
        dropZone.style.background = 'rgba(0, 255, 157, 0.05)';
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.style.borderColor = 'var(--glass-border)';
        dropZone.style.background = 'transparent';
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = 'var(--glass-border)';
        if (e.dataTransfer.files.length) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    fileInput.addEventListener('change', function() {
        if (this.files && this.files[0]) {
            handleFile(this.files[0]);
        }
    });

    function handleFile(file) {
        if (!file.type.match('image.*')) {
            showTerminalMessage("ERROR: Invalid biological specimen format. Use JPEG/PNG.", true);
            return;
        }
        selectedFile = file;
        const reader = new FileReader();
        reader.onload = function(e) {
            previewImage.src = e.target.result;
            uploadWrapper.style.display = 'none';
            previewContainer.style.display = 'block';
            resultBox.style.display = 'none';
        }
        reader.readAsDataURL(file);
    }

    function showTerminalMessage(msg, isError = false) {
        const div = document.createElement('div');
        div.style.marginBottom = '5px';
        div.style.color = isError ? '#ff4d4d' : 'var(--text-dim)';
        div.textContent = `> ${msg}`;
        terminalOutput.appendChild(div);
        terminalLoader.scrollTop = terminalLoader.scrollHeight;
    }

    predictBtn.addEventListener('click', () => {
        if (!selectedFile) return;

        // Setup UI for analysis
        predictBtn.disabled = true;
        previewContainer.style.opacity = '0.5';
        terminalLoader.style.display = 'block';
        scanLine.style.display = 'block';
        terminalOutput.innerHTML = ''; // Clear old logs

        const messages = [
            "Calibrating optical sensors...",
            "Establishing neural link to ECOSCAN_CORE...",
            "Extracting high-dimensional feature vectors...",
            "Running multi-layer pattern recognition...",
            "Cross-referencing with global pathology database...",
            "Finalizing diagnostic report..."
        ];

        let msgIndex = 0;
        let progress = 0;
        
        const interval = setInterval(() => {
            progress += Math.random() * 8;
            if (progress > 95) progress = 95;
            terminalProgress.style.width = `${progress}%`;

            if (msgIndex < messages.length && Math.random() > 0.7) {
                showTerminalMessage(messages[msgIndex]);
                msgIndex++;
            }
        }, 150);

        // Upload and predict
        const formData = new FormData();
        formData.append('file', selectedFile);

        fetch('/api/predict', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            clearInterval(interval);
            terminalProgress.style.width = '100%';
            showTerminalMessage("SUCCESS: Analysis cycle complete.");

            setTimeout(() => {
                terminalLoader.style.display = 'none';
                scanLine.style.display = 'none';
                previewContainer.style.display = 'none';
                
                if (data.error) {
                    alert('CRITICAL ERROR: ' + data.error);
                    location.reload();
                } else {
                    resultBox.style.display = 'block';
                    resultText.textContent = data.prediction;
                    
                    const solutionContainer = document.getElementById('solution-container');
                    const solutionText = document.getElementById('solution-text');
                    
                    if (data.solution) {
                        solutionContainer.style.display = 'block';
                        solutionText.textContent = data.solution;
                    }

                    if(data.is_healthy) {
                        statusBadge.textContent = "OPTIMAL_HEALTH";
                        statusBadge.style.borderColor = "var(--primary-neon)";
                        statusBadge.style.color = "var(--primary-neon)";
                        launchConfetti();
                    } else {
                        statusBadge.textContent = "PATHOGEN_DETECTED";
                        statusBadge.style.borderColor = "#ff4d4d";
                        statusBadge.style.color = "#ff4d4d";
                        statusBadge.style.background = "rgba(255, 77, 77, 0.1)";
                    }
                }
            }, 1000);
        })
        .catch(error => {
            console.error('Error:', error);
            clearInterval(interval);
            showTerminalMessage("FATAL: Network uplink failure.", true);
            predictBtn.disabled = false;
            previewContainer.style.opacity = '1';
        });
    });
    
    function launchConfetti() {
        const canvas = document.createElement('canvas');
        canvas.style.position = 'fixed';
        canvas.style.inset = '0';
        canvas.style.width = '100vw';
        canvas.style.height = '100vh';
        canvas.style.pointerEvents = 'none';
        canvas.style.zIndex = '9999';
        document.body.appendChild(canvas);
        
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        const particles = [];
        const colors = ['#00ff9d', '#00d4ff', '#ffffff'];
        
        for(let i=0; i<100; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: -20,
                vx: (Math.random() - 0.5) * 5,
                vy: Math.random() * 10 + 5,
                size: Math.random() * 4 + 2,
                color: colors[Math.floor(Math.random() * colors.length)],
                life: 1
            });
        }
        
        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            let active = false;
            particles.forEach(p => {
                if(p.life > 0) {
                    active = true;
                    p.x += p.vx;
                    p.y += p.vy;
                    p.vy += 0.1;
                    p.life -= 0.005;
                    
                    ctx.globalAlpha = p.life;
                    ctx.fillStyle = p.color;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                    ctx.fill();
                }
            });
            if(active) requestAnimationFrame(animate);
            else document.body.removeChild(canvas);
        }
        animate();
    }
});
