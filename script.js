// ADI SCRAPPER - Quantum Edition v5.0
// Main Application Controller

class AdiScrapper {
    constructor() {
        this.audioEnabled = true;
        this.effectsEnabled = true;
        this.isScanning = false;
        this.currentTheme = 'dark';
        this.aiVoiceEnabled = false;
        this.scanStartTime = null;
        this.scanInterval = null;
        
        this.clickSounds = [
            'clickSound1', 'clickSound2', 'clickSound3',
            'clickSound4', 'clickSound5'
        ];
        
        this.init();
    }
    
    init() {
        this.initWebGL();
        this.initParticles();
        this.initAudioVisualizer();
        this.initEventListeners();
        this.initChatbot();
        this.initSystemMonitor();
        this.initCharts();
        this.updateDateTime();
        
        this.playSound('successSound');
        this.showNotification('ADI SCRAPPER Quantum Edition v5.0 initialized', 'success');
    }
    
    initWebGL() {
        const container = document.getElementById('webgl-bg');
        if (!container) return;
        
        try {
            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
            const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
            
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            container.appendChild(renderer.domElement);
            
            // Create grid geometry
            const gridGeometry = new THREE.BufferGeometry();
            const gridSize = 50;
            const gridDivisions = 50;
            const vertices = [];
            
            for (let i = 0; i <= gridDivisions; i++) {
                const x = (i / gridDivisions) * gridSize - gridSize / 2;
                
                vertices.push(x, 0, -gridSize / 2);
                vertices.push(x, 0, gridSize / 2);
                
                const z = (i / gridDivisions) * gridSize - gridSize / 2;
                vertices.push(-gridSize / 2, 0, z);
                vertices.push(gridSize / 2, 0, z);
            }
            
            gridGeometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
            
            const gridMaterial = new THREE.LineBasicMaterial({
                color: 0x00c3ff,
                transparent: true,
                opacity: 0.1
            });
            
            const grid = new THREE.LineSegments(gridGeometry, gridMaterial);
            scene.add(grid);
            
            // Create glowing orbs
            const orbCount = 20;
            const orbs = [];
            
            for (let i = 0; i < orbCount; i++) {
                const geometry = new THREE.SphereGeometry(Math.random() * 0.5 + 0.2, 16, 16);
                const material = new THREE.MeshBasicMaterial({
                    color: i % 3 === 0 ? 0x00c3ff : i % 3 === 1 ? 0xff0064 : 0x00ff88,
                    transparent: true,
                    opacity: 0.3
                });
                
                const orb = new THREE.Mesh(geometry, material);
                
                orb.position.x = (Math.random() - 0.5) * gridSize;
                orb.position.y = (Math.random() - 0.5) * 10;
                orb.position.z = (Math.random() - 0.5) * gridSize;
                
                orb.userData = {
                    speed: Math.random() * 0.02 + 0.01,
                    amplitude: Math.random() * 2 + 1,
                    timeOffset: Math.random() * Math.PI * 2
                };
                
                scene.add(orb);
                orbs.push(orb);
            }
            
            camera.position.z = 15;
            camera.position.y = 5;
            
            // Animation
            const animate = () => {
                requestAnimationFrame(animate);
                
                const time = Date.now() * 0.001;
                
                // Animate orbs
                orbs.forEach((orb, i) => {
                    orb.position.y = Math.sin(time * orb.userData.speed + orb.userData.timeOffset) * orb.userData.amplitude;
                    orb.rotation.x = time * 0.5;
                    orb.rotation.y = time * 0.5;
                    
                    // Pulsing effect
                    const scale = 1 + Math.sin(time * 2 + i) * 0.2;
                    orb.scale.setScalar(scale);
                });
                
                // Rotate camera slowly
                camera.position.x = Math.sin(time * 0.1) * 10;
                camera.position.z = Math.cos(time * 0.1) * 10;
                camera.lookAt(0, 0, 0);
                
                renderer.render(scene, camera);
            };
            
            animate();
            
            // Handle resize
            window.addEventListener('resize', () => {
                camera.aspect = window.innerWidth / window.innerHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(window.innerWidth, window.innerHeight);
            });
            
        } catch (error) {
            console.log('WebGL initialization failed:', error);
        }
    }
    
    initParticles() {
        const particlesContainer = document.getElementById('particles-container');
        if (!particlesContainer) return;
        
        particlesJS(particlesContainer, {
            particles: {
                number: { value: 80, density: { enable: true, value_area: 800 } },
                color: { value: ["#00c3ff", "#ff0064", "#00ff88"] },
                shape: { type: "circle" },
                opacity: { value: 0.5, random: true },
                size: { value: 3, random: true },
                line_linked: {
                    enable: true,
                    distance: 150,
                    color: "#00c3ff",
                    opacity: 0.2,
                    width: 1
                },
                move: {
                    enable: true,
                    speed: 2,
                    direction: "none",
                    random: true,
                    straight: false,
                    out_mode: "out",
                    bounce: false
                }
            },
            interactivity: {
                detect_on: "canvas",
                events: {
                    onhover: { enable: true, mode: "repulse" },
                    onclick: { enable: true, mode: "push" }
                }
            },
            retina_detect: true
        });
    }
    
    initAudioVisualizer() {
        const canvas = document.getElementById('audio-visualizer');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        let audioContext;
        let analyser;
        let dataArray;
        let source;
        let animationId;
        
        // Create mock audio data for visualization
        const drawVisualizer = () => {
            if (!this.effectsEnabled) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                return;
            }
            
            animationId = requestAnimationFrame(drawVisualizer);
            
            ctx.fillStyle = 'rgba(10, 10, 30, 0.1)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Generate random data for visualization
            const time = Date.now() * 0.001;
            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            const maxRadius = Math.min(centerX, centerY) * 0.8;
            
            // Draw multiple rings
            for (let i = 0; i < 5; i++) {
                const radius = maxRadius * (0.3 + i * 0.1);
                const points = 200;
                
                ctx.beginPath();
                ctx.strokeStyle = `rgba(${i === 0 ? '0,195,255' : i === 1 ? '255,0,100' : '0,255,136'}, ${0.1 + i * 0.05})`;
                ctx.lineWidth = 2;
                
                for (let j = 0; j <= points; j++) {
                    const angle = (j / points) * Math.PI * 2;
                    const variation = Math.sin(angle * 5 + time * 2 + i) * 20;
                    const x = centerX + Math.cos(angle) * (radius + variation);
                    const y = centerY + Math.sin(angle) * (radius + variation);
                    
                    if (j === 0) {
                        ctx.moveTo(x, y);
                    } else {
                        ctx.lineTo(x, y);
                    }
                }
                
                ctx.closePath();
                ctx.stroke();
            }
            
            // Draw central glow
            const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, maxRadius * 0.5);
            gradient.addColorStop(0, 'rgba(0, 195, 255, 0.3)');
            gradient.addColorStop(1, 'transparent');
            
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        };
        
        drawVisualizer();
        
        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        });
    }
    
    initEventListeners() {
        // Button click handlers with random sounds
        document.querySelectorAll('button, .clickable').forEach(button => {
            button.addEventListener('click', (e) => {
                if (this.audioEnabled) {
                    this.playRandomClickSound();
                }
                
                // Add ripple effect
                if (this.effectsEnabled) {
                    this.createRippleEffect(e);
                }
            });
        });
        
        // Theme toggle
        document.getElementById('themeToggle')?.addEventListener('click', () => {
            this.toggleTheme();
        });
        
        // Audio toggle
        document.getElementById('audioToggle')?.addEventListener('click', () => {
            this.audioEnabled = !this.audioEnabled;
            this.showNotification(
                this.audioEnabled ? 'Audio enabled' : 'Audio disabled',
                this.audioEnabled ? 'success' : 'warning'
            );
        });
        
        // Effects toggle
        document.getElementById('effectsToggle')?.addEventListener('click', () => {
            this.effectsEnabled = !this.effectsEnabled;
            this.showNotification(
                this.effectsEnabled ? 'Effects enabled' : 'Effects disabled',
                this.effectsEnabled ? 'success' : 'warning'
            );
        });
        
        // Scanner controls
        document.getElementById('startScanner')?.addEventListener('click', () => {
            this.startScanner();
        });
        
        document.getElementById('stopScanner')?.addEventListener('click', () => {
            this.stopScanner();
        });
        
        // File upload
        const fileDropZone = document.getElementById('fileDropZone');
        const fileInput = document.getElementById('fileInput');
        
        if (fileDropZone && fileInput) {
            fileDropZone.addEventListener('click', () => fileInput.click());
            
            fileDropZone.addEventListener('dragover', (e) => {
                e.preventDefault();
                fileDropZone.style.borderColor = 'var(--primary)';
                fileDropZone.style.background = 'rgba(0, 195, 255, 0.1)';
            });
            
            fileDropZone.addEventListener('dragleave', () => {
                fileDropZone.style.borderColor = 'rgba(0, 195, 255, 0.3)';
                fileDropZone.style.background = 'transparent';
            });
            
            fileDropZone.addEventListener('drop', (e) => {
                e.preventDefault();
                fileDropZone.style.borderColor = 'rgba(0, 195, 255, 0.3)';
                fileDropZone.style.background = 'transparent';
                
                const files = Array.from(e.dataTransfer.files);
                this.handleFiles(files);
            });
            
            fileInput.addEventListener('change', (e) => {
                const files = Array.from(e.target.files);
                this.handleFiles(files);
            });
        }
        
        // Tool buttons
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tool = e.currentTarget.dataset.tool;
                this.runTool(tool);
            });
        });
        
        // Preset cards
        document.querySelectorAll('.preset-card').forEach(card => {
            card.addEventListener('click', (e) => {
                document.querySelectorAll('.preset-card').forEach(c => c.classList.remove('active'));
                e.currentTarget.classList.add('active');
                
                const preset = e.currentTarget.dataset.preset;
                this.loadPreset(preset);
            });
        });
        
        // Results tabs
        document.querySelectorAll('.result-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabId = e.currentTarget.dataset.tab;
                this.showResultsTab(tabId);
            });
        });
        
        // AI toggle
        document.getElementById('aiToggle')?.addEventListener('click', () => {
            this.toggleAI();
        });
        
        // AI voice toggle
        document.getElementById('aiVoiceToggle')?.addEventListener('click', () => {
            this.toggleAIVoice();
        });
        
        // AI send message
        document.getElementById('aiSend')?.addEventListener('click', () => {
            this.sendAIMessage();
        });
        
        document.getElementById('aiInput')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendAIMessage();
            }
        });
        
        // Quick actions
        document.querySelectorAll('.quick-action').forEach(action => {
            action.addEventListener('click', (e) => {
                const actionType = e.currentTarget.dataset.action;
                this.handleQuickAction(actionType);
            });
        });
    }
    
    initChatbot() {
        this.aiResponses = {
            greetings: [
                "Hello! I'm Adi, your AI assistant for web scraping and security analysis.",
                "Hi there! Ready to help you with your web scraping needs.",
                "Greetings! How can I assist you with web scraping today?"
            ],
            
            scraping: {
                basics: "Web scraping involves extracting data from websites. Key considerations include:\n• Respect robots.txt\n• Use proper headers\n• Implement rate limiting\n• Handle errors gracefully\n• Consider legal implications",
                tools: "Popular web scraping tools:\n• BeautifulSoup (Python)\n• Scrapy (Python)\n• Puppeteer (Node.js)\n• Selenium (Multiple languages)\n• ADI SCRAPPER (Our advanced platform)",
                techniques: "Advanced scraping techniques:\n• Headless browser automation\n• API reverse engineering\n• Session management\n• CAPTCHA solving\n• Distributed crawling"
            },
            
            security: {
                vulnerabilities: "Common web vulnerabilities to check:\n• SQL Injection\n• XSS (Cross-Site Scripting)\n• CSRF (Cross-Site Request Forgery)\n• File inclusion\n• Information disclosure",
                bestPractices: "Security best practices:\n• Input validation and sanitization\n• Proper authentication/authorization\n• HTTPS enforcement\n• Regular security audits\n• Secure coding practices",
                scanning: "Our security scanner checks for:\n• Open ports and services\n• SSL/TLS configuration\n• Security headers\n• Known vulnerabilities\n• Configuration issues"
            },
            
            tools: {
                fileAnalyzer: "The File Analyzer can:\n• Detect malware signatures\n• Analyze file structure\n• Check for vulnerabilities\n• Validate file integrity\n• Generate security reports",
                networkTools: "Network tools include:\n• IP/DNS lookups\n• Port scanning\n• WHOIS queries\n• SSL certificate checks\n• Network mapping",
                dataTools: "Data processing tools:\n• JSON/XML formatters\n• Encoding/decoding\n• Hash generators\n• Regular expression testing\n• Data transformation"
            },
            
            code: {
                examples: {
                    python: "```python\nimport requests\nfrom bs4 import BeautifulSoup\n\nurl = 'https://example.com'\nresponse = requests.get(url)\nsoup = BeautifulSoup(response.text, 'html.parser')\n# Extract data here\n```",
                    javascript: "```javascript\nconst puppeteer = require('puppeteer');\n\nasync function scrape(url) {\n    const browser = await puppeteer.launch();\n    const page = await browser.newPage();\n    await page.goto(url);\n    // Extract data here\n    await browser.close();\n}\n```"
                }
            },
            
            help: "I can help you with:\n• Web scraping techniques\n• Security vulnerability analysis\n• Tool explanations and usage\n• Code examples\n• Best practices\n• Troubleshooting",
            
            unknown: "I'm not sure about that. Could you rephrase or ask about:\n• Web scraping\n• Security analysis\n• Tool usage\n• Code examples"
        };
        
        this.chatHistory = [];
    }
    
    initSystemMonitor() {
        this.updateSystemStats();
        setInterval(() => this.updateSystemStats(), 2000);
        setInterval(() => this.updateDateTime(), 1000);
    }
    
    initCharts() {
        const ctx = document.getElementById('resultsChart');
        if (!ctx) return;
        
        this.resultsChart = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: ['Security', 'Performance', 'SEO', 'Accessibility', 'Best Practices', 'Assets'],
                datasets: [{
                    label: 'Current Scan',
                    data: [85, 92, 78, 88, 90, 95],
                    backgroundColor: 'rgba(0, 195, 255, 0.2)',
                    borderColor: 'rgba(0, 195, 255, 1)',
                    borderWidth: 2,
                    pointBackgroundColor: 'rgba(0, 195, 255, 1)',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4
                }]
            },
            options: {
                scales: {
                    r: {
                        angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        pointLabels: { color: 'var(--text)' },
                        ticks: { display: false, backdropColor: 'transparent' },
                        suggestedMin: 0,
                        suggestedMax: 100
                    }
                },
                plugins: {
                    legend: { labels: { color: 'var(--text)' } }
                }
            }
        });
    }
    
    updateSystemStats() {
        // Simulate dynamic system stats
        const cpu = 20 + Math.random() * 30;
        const memory = 30 + Math.random() * 40;
        const network = Math.random() * 200 + 50;
        const storage = 40 + Math.random() * 30;
        
        // Update UI
        document.getElementById('cpuUsage')?.textContent = `${Math.round(cpu)}%`;
        document.getElementById('memoryUsageMonitor')?.textContent = `${(memory / 100 * 4).toFixed(1)}/4GB`;
        document.getElementById('networkSpeed')?.textContent = `${Math.round(network)} KB/s`;
        document.getElementById('storageUsage')?.textContent = `${Math.round(storage)}%`;
        
        // Update progress bars
        document.querySelectorAll('.cpu-fill').forEach(el => {
            el.style.width = `${cpu}%`;
        });
        
        document.querySelectorAll('.memory-fill').forEach(el => {
            el.style.width = `${memory}%`;
        });
        
        document.querySelectorAll('.network-fill').forEach(el => {
            el.style.width = `${Math.min(100, network / 2)}%`;
        });
        
        document.querySelectorAll('.storage-fill').forEach(el => {
            el.style.width = `${storage}%`;
        });
    }
    
    updateDateTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString();
        const dateString = now.toLocaleDateString();
        
        document.getElementById('currentTime')?.textContent = timeString;
        
        // Calculate uptime (simulated)
        const startTime = new Date('2024-01-01T00:00:00');
        const uptime = now - startTime;
        const hours = Math.floor(uptime / 3600000);
        const minutes = Math.floor((uptime % 3600000) / 60000);
        const seconds = Math.floor((uptime % 60000) / 1000);
        
        document.getElementById('systemUptime')?.textContent = 
            `Uptime: ${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    playRandomClickSound() {
        if (!this.audioEnabled) return;
        
        const soundId = this.clickSounds[Math.floor(Math.random() * this.clickSounds.length)];
        const sound = document.getElementById(soundId);
        
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(e => console.log('Audio play failed:', e));
        }
    }
    
    playSound(soundId) {
        if (!this.audioEnabled) return;
        
        const sound = document.getElementById(soundId);
        if (sound) {
            sound.currentTime = 0;
            sound.play().catch(e => console.log('Audio play failed:', e));
        }
    }
    
    createRippleEffect(event) {
        if (!this.effectsEnabled) return;
        
        const button = event.currentTarget;
        const ripple = document.createElement('span');
        const rect = button.getBoundingClientRect();
        
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;
        
        ripple.style.cssText = `
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.7);
            transform: scale(0);
            animation: ripple 0.6s linear;
            width: ${size}px;
            height: ${size}px;
            top: ${y}px;
            left: ${x}px;
            pointer-events: none;
        `;
        
        button.style.position = 'relative';
        button.style.overflow = 'hidden';
        button.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    }
    
    toggleTheme() {
        const themes = ['dark', 'light', 'cyber', 'matrix'];
        const currentIndex = themes.indexOf(this.currentTheme);
        this.currentTheme = themes[(currentIndex + 1) % themes.length];
        
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        
        this.showNotification(`Theme changed to ${this.currentTheme}`, 'info');
    }
    
    startScanner() {
        const urlInput = document.getElementById('targetUrl');
        const url = urlInput.value.trim();
        
        if (!url) {
            this.showNotification('Please enter a target URL', 'error');
            this.playSound('errorSound');
            return;
        }
        
        this.isScanning = true;
        this.scanStartTime = Date.now();
        this.playSound('scanSound');
        
        // Update UI
        document.getElementById('startScanner').disabled = true;
        document.getElementById('stopScanner').disabled = false;
        
        const consoleElement = document.getElementById('scannerConsole');
        if (consoleElement) {
            this.addConsoleMessage('Starting quantum scan...', 'info');
            this.addConsoleMessage(`Target: ${url}`, 'info');
            this.addConsoleMessage('Initializing scanner modules...', 'success');
        }
        
        // Simulate scanning progress
        let progress = 0;
        this.scanInterval = setInterval(() => {
            progress += Math.random() * 10;
            
            if (progress >= 100) {
                this.completeScan();
                return;
            }
            
            // Update live stats
            const elapsed = (Date.now() - this.scanStartTime) / 1000;
            document.getElementById('scanDuration').textContent = 
                `${Math.floor(elapsed / 60).toString().padStart(2, '0')}:${Math.floor(elapsed % 60).toString().padStart(2, '0')}`;
            
            document.getElementById('fileCount').textContent = Math.floor(progress * 2);
            document.getElementById('scanSpeedLive').textContent = `${Math.floor(Math.random() * 50) + 20} req/s`;
            document.getElementById('memoryUsage').textContent = `${Math.floor(Math.random() * 500) + 100} MB`;
            
            // Add random console messages
            if (Math.random() > 0.7) {
                const messages = [
                    'Scanning page structure...',
                    'Extracting assets...',
                    'Analyzing JavaScript...',
                    'Checking security headers...',
                    'Crawling internal links...',
                    'Detecting backend technologies...',
                    'Scanning for vulnerabilities...'
                ];
                
                this.addConsoleMessage(messages[Math.floor(Math.random() * messages.length)], 'info');
            }
        }, 500);
    }
    
    stopScanner() {
        this.isScanning = false;
        clearInterval(this.scanInterval);
        
        document.getElementById('startScanner').disabled = false;
        document.getElementById('stopScanner').disabled = true;
        
        this.addConsoleMessage('Scan aborted by user', 'warning');
        this.playSound('errorSound');
    }
    
    completeScan() {
        clearInterval(this.scanInterval);
        this.isScanning = false;
        
        document.getElementById('startScanner').disabled = false;
        document.getElementById('stopScanner').disabled = true;
        
        const elapsed = (Date.now() - this.scanStartTime) / 1000;
        const files = Math.floor(Math.random() * 500) + 100;
        const vulnerabilities = Math.floor(Math.random() * 20);
        
        this.addConsoleMessage('Scan completed successfully!', 'success');
        this.addConsoleMessage(`Duration: ${elapsed.toFixed(1)} seconds`, 'info');
        this.addConsoleMessage(`Files found: ${files}`, 'info');
        this.addConsoleMessage(`Vulnerabilities detected: ${vulnerabilities}`, 
            vulnerabilities > 0 ? 'warning' : 'success');
        
        this.updateResultsPanel(files, vulnerabilities);
        this.playSound('successSound');
        this.showNotification('Scan completed successfully!', 'success');
    }
    
    addConsoleMessage(message, type = 'info') {
        const consoleElement = document.getElementById('scannerConsole');
        if (!consoleElement) return;
        
        const line = document.createElement('div');
        line.className = `console-line ${type}`;
        
        const now = new Date();
        const timestamp = `[${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}]`;
        
        line.innerHTML = `
            <span class="timestamp">${timestamp}</span>
            <span class="message">${message}</span>
        `;
        
        consoleElement.appendChild(line);
        consoleElement.scrollTop = consoleElement.scrollHeight;
    }
    
    updateResultsPanel(files, vulnerabilities) {
        // Update overview cards
        document.querySelector('.overview-card.critical .overview-value').textContent = vulnerabilities;
        document.querySelector('.overview-card.success .overview-value').textContent = files - vulnerabilities;
        
        // Update chart
        if (this.resultsChart) {
            this.resultsChart.data.datasets[0].data = [
                Math.max(70, 100 - vulnerabilities * 2), // Security
                85 + Math.random() * 15, // Performance
                75 + Math.random() * 20, // SEO
                80 + Math.random() * 15, // Accessibility
                85 + Math.random() * 10, // Best Practices
                90 + Math.random() * 10  // Assets
            ];
            this.resultsChart.update();
        }
    }
    
    handleFiles(files) {
        if (!files.length) return;
        
        const fileList = document.getElementById('fileList');
        if (!fileList) return;
        
        fileList.innerHTML = '';
        
        files.forEach((file, index) => {
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';
            fileItem.innerHTML = `
                <i class="fas fa-file"></i>
                <span>${file.name}</span>
                <span>${this.formatFileSize(file.size)}</span>
                <button class="remove-file" data-index="${index}">
                    <i class="fas fa-times"></i>
                </button>
            `;
            
            fileList.appendChild(fileItem);
        });
        
        this.showNotification(`Loaded ${files.length} file(s)`, 'success');
        
        // Add remove functionality
        document.querySelectorAll('.remove-file').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const index = parseInt(e.currentTarget.dataset.index);
                files.splice(index, 1);
                this.handleFiles(files);
            });
        });
    }
    
    runTool(tool) {
        const toolActions = {
            ip: () => this.showToolResult('IP Lookup', 'Fetching IP information...'),
            dns: () => this.showToolResult('DNS Check', 'Checking DNS records...'),
            ping: () => this.showToolResult('Ping Test', 'Testing connection...'),
            whois: () => this.showToolResult('WHOIS Lookup', 'Querying WHOIS database...'),
            ssl: () => this.showToolResult('SSL Check', 'Analyzing SSL certificate...'),
            headers: () => this.showToolResult('Headers Analysis', 'Checking HTTP headers...'),
            ports: () => this.showToolResult('Port Scan', 'Scanning open ports...'),
            subdomains: () => this.showToolResult('Subdomain Scan', 'Finding subdomains...'),
            json: () => this.showToolResult('JSON Formatter', 'Formatting JSON data...'),
            encode: () => this.showToolResult('Encoder/Decoder', 'Processing data...'),
            hash: () => this.showToolResult('Hash Generator', 'Generating hash...'),
            regex: () => this.showToolResult('Regex Tester', 'Testing regular expression...')
        };
        
        if (toolActions[tool]) {
            toolActions[tool]();
        }
    }
    
    showToolResult(toolName, message) {
        this.showNotification(`${toolName} initiated`, 'info');
        
        setTimeout(() => {
            const modal = document.getElementById('presetModal');
            if (modal) {
                modal.querySelector('.modal-body').innerHTML = `
                    <h4>${toolName} Results</h4>
                    <div class="tool-results">
                        <p><strong>Status:</strong> Completed</p>
                        <p><strong>Time:</strong> ${new Date().toLocaleTimeString()}</p>
                        <p><strong>Result:</strong> Analysis successful</p>
                        <pre><code>${JSON.stringify({
                            tool: toolName,
                            status: 'success',
                            timestamp: new Date().toISOString(),
                            data: 'Sample tool results would appear here...'
                        }, null, 2)}</code></pre>
                    </div>
                `;
                modal.style.display = 'flex';
            }
        }, 1500);
    }
    
    loadPreset(preset) {
        const presets = {
            quick: {
                depth: 2,
                threads: 5,
                options: ['backend', 'assets']
            },
            deep: {
                depth: 5,
                threads: 10,
                options: ['backend', 'vuln', 'sitemap', 'assets']
            },
            security: {
                depth: 3,
                threads: 8,
                options: ['vuln', 'headers', 'ports', 'subdomains']
            },
            api: {
                depth: 3,
                threads: 6,
                options: ['backend', 'api', 'endpoints']
            }
        };
        
        const config = presets[preset] || presets.quick;
        
        // Update UI
        document.getElementById('depthLimit').value = config.depth;
        document.getElementById('threadCount').value = config.threads;
        
        this.showNotification(`${preset} preset loaded`, 'success');
    }
    
    showResultsTab(tabId) {
        // Update tab buttons
        document.querySelectorAll('.result-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`.result-tab[data-tab="${tabId}"]`)?.classList.add('active');
        
        // Show selected tab content
        document.querySelectorAll('.results-tab').forEach(tab => {
            tab.style.display = 'none';
        });
        document.getElementById(`${tabId}Tab`).style.display = 'block';
    }
    
    toggleAI() {
        const aiBody = document.getElementById('aiBody');
        const toggleBtn = document.getElementById('aiToggle');
        
        if (aiBody.classList.contains('collapsed')) {
            aiBody.classList.remove('collapsed');
            toggleBtn.innerHTML = '<i class="fas fa-chevron-up"></i>';
        } else {
            aiBody.classList.add('collapsed');
            toggleBtn.innerHTML = '<i class="fas fa-chevron-down"></i>';
        }
    }
    
    toggleAIVoice() {
        this.aiVoiceEnabled = !this.aiVoiceEnabled;
        const btn = document.getElementById('aiVoiceToggle');
        
        if (this.aiVoiceEnabled) {
            btn.innerHTML = '<i class="fas fa-microphone-slash"></i>';
            btn.style.color = 'var(--accent)';
            this.showNotification('AI voice enabled', 'success');
        } else {
            btn.innerHTML = '<i class="fas fa-microphone"></i>';
            btn.style.color = '';
            this.showNotification('AI voice disabled', 'warning');
        }
    }
    
    sendAIMessage() {
        const input = document.getElementById('aiInput');
        const message = input.value.trim();
        
        if (!message) return;
        
        // Add user message
        this.addAIMessage(message, 'user');
        input.value = '';
        
        // Show typing indicator
        this.showTypingIndicator();
        
        // Get AI response
        setTimeout(() => {
            this.hideTypingIndicator();
            const response = this.getAIResponse(message);
            this.addAIMessage(response, 'ai');
            
            if (this.aiVoiceEnabled) {
                this.speakAIResponse(response);
            }
        }, 1000 + Math.random() * 2000);
    }
    
    addAIMessage(text, sender) {
        const messagesContainer = document.getElementById('aiMessages');
        if (!messagesContainer) return;
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        
        const now = new Date();
        const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        messageDiv.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-${sender === 'ai' ? 'robot' : 'user'}"></i>
            </div>
            <div class="message-content">
                <div class="message-text">
                    <p>${this.formatAIText(text)}</p>
                </div>
                <div class="message-time">${timeString}</div>
            </div>
        `;
        
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        // Store in history
        this.chatHistory.push({ sender, text, time: now });
    }
    
    formatAIText(text) {
        // Convert markdown-like formatting
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
            .replace(/`(.*?)`/g, '<code>$1</code>')
            .replace(/\n/g, '<br>')
            .replace(/• (.*?)(<br>|$)/g, '<li>$1</li>')
            .replace(/<li>/g, '<ul><li>')
            .replace(/<\/li>(?!<li>)/g, '</li></ul>');
    }
    
    showTypingIndicator() {
        const typingElement = document.getElementById('aiTyping');
        if (typingElement) {
            typingElement.style.display = 'flex';
        }
    }
    
    hideTypingIndicator() {
        const typingElement = document.getElementById('aiTyping');
        if (typingElement) {
            typingElement.style.display = 'none';
        }
    }
    
    getAIResponse(message) {
        const lowerMessage = message.toLowerCase();
        
        // Check for greetings
        if (lowerMessage.match(/\b(hi|hello|hey|greetings)\b/)) {
            return this.getRandomResponse(this.aiResponses.greetings);
        }
        
        // Check for scraping related
        if (lowerMessage.match(/\b(scrap|extract|data|web.*data)\b/)) {
            if (lowerMessage.match(/\b(basic|beginner|start)\b/)) {
                return this.aiResponses.scraping.basics;
            }
            if (lowerMessage.match(/\b(tool|software|platform)\b/)) {
                return this.aiResponses.scraping.tools;
            }
            if (lowerMessage.match(/\b(technique|method|advanced)\b/)) {
                return this.aiResponses.scraping.techniques;
            }
            return "I can help you with web scraping! Would you like to know about:\n• Basic principles\n• Available tools\n• Advanced techniques\n• Best practices";
        }
        
        // Check for security related
        if (lowerMessage.match(/\b(security|vulnerability|hack|secure)\b/)) {
            if (lowerMessage.match(/\b(vulnerability|weakness|exploit)\b/)) {
                return this.aiResponses.security.vulnerabilities;
            }
            if (lowerMessage.match(/\b(practice|best|secure)\b/)) {
                return this.aiResponses.security.bestPractices;
            }
            if (lowerMessage.match(/\b(scan|check|audit)\b/)) {
                return this.aiResponses.security.scanning;
            }
            return "I can help with security analysis! Would you like to know about:\n• Common vulnerabilities\n• Security best practices\n• Scanning techniques\n• Protection methods";
        }
        
        // Check for tools related
        if (lowerMessage.match(/\b(tool|feature|function)\b/)) {
            if (lowerMessage.match(/\b(file|analyzer)\b/)) {
                return this.aiResponses.tools.fileAnalyzer;
            }
            if (lowerMessage.match(/\b(network|ip|dns|port)\b/)) {
                return this.aiResponses.tools.networkTools;
            }
            if (lowerMessage.match(/\b(data|encode|hash|regex)\b/)) {
                return this.aiResponses.tools.dataTools;
            }
            return "I can explain our tools! Would you like to know about:\n• File Analyzer\n• Network Tools\n• Data Tools\n• Security Scanner";
        }
        
        // Check for code examples
        if (lowerMessage.match(/\b(code|example|sample|program)\b/)) {
            if (lowerMessage.match(/\b(python|py)\b/)) {
                return this.aiResponses.code.examples.python;
            }
            if (lowerMessage.match(/\b(javascript|js|node)\b/)) {
                return this.aiResponses.code.examples.javascript;
            }
            return "I can provide code examples! Would you like examples in:\n• Python\n• JavaScript\n• Other languages";
        }
        
        // Check for help
        if (lowerMessage.match(/\b(help|assist|support)\b/)) {
            return this.aiResponses.help;
        }
        
        // Default response
        return this.aiResponses.unknown;
    }
    
    getRandomResponse(responses) {
        return responses[Math.floor(Math.random() * responses.length)];
    }
    
    speakAIResponse(text) {
        if (!('speechSynthesis' in window)) return;
        
        // Remove markdown formatting
        const plainText = text.replace(/[#*`]/g, '').replace(/\n/g, '. ');
        
        const utterance = new SpeechSynthesisUtterance(plainText);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.volume = 0.8;
        
        speechSynthesis.speak(utterance);
    }
    
    handleQuickAction(actionType) {
        const actions = {
            'scrape-help': "Web scraping involves extracting data from websites. Key considerations:\n• Respect robots.txt and terms of service\n• Use proper user-agents\n• Implement rate limiting\n• Handle errors gracefully\n• Consider using APIs when available",
            'security-tips': "Security best practices:\n• Always validate and sanitize input\n• Use HTTPS everywhere\n• Implement proper authentication\n• Keep software updated\n• Regular security audits\n• Use secure coding practices",
            'code-example': "Python web scraping example:\n```python\nimport requests\nfrom bs4 import BeautifulSoup\n\nurl = 'https://example.com'\nheaders = {'User-Agent': 'Mozilla/5.0'}\nresponse = requests.get(url, headers=headers)\nsoup = BeautifulSoup(response.text, 'html.parser')\n# Extract title\ntitle = soup.title.string\nprint(f'Title: {title}')\n```",
            'analyze-results': "To analyze scan results:\n1. Check critical vulnerabilities first\n2. Review security headers\n3. Analyze performance metrics\n4. Check SEO recommendations\n5. Review asset optimization\n6. Generate comprehensive report"
        };
        
        if (actions[actionType]) {
            this.addAIMessage(actions[actionType], 'ai');
        }
    }
    
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };
        
        notification.innerHTML = `
            <i class="${icons[type]}"></i>
            <span>${message}</span>
            <button class="notification-close">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        // Add styles
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: type === 'success' ? 'rgba(0, 255, 136, 0.9)' :
                      type === 'error' ? 'rgba(255, 0, 100, 0.9)' :
                      type === 'warning' ? 'rgba(255, 204, 0, 0.9)' :
                      'rgba(0, 195, 255, 0.9)',
            color: 'white',
            padding: '15px 20px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '15px',
            zIndex: '9999',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: '0 5px 20px rgba(0, 0, 0, 0.3)',
            animation: 'slideInRight 0.3s ease, slideOutRight 0.3s ease 2.7s',
            maxWidth: '400px'
        });
        
        // Add close functionality
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });
        
        document.body.appendChild(notification);
        
        // Auto-remove
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 3000);
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new AdiScrapper();
    
    // Add CSS for animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        @keyframes ripple {
            to { transform: scale(4); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
    
    // Add modal close functionality
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.closest('.modal').style.display = 'none';
        });
    });
    
    // Close modal when clicking outside
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
    
    // Initialize tooltips
    document.querySelectorAll('[title]').forEach(element => {
        element.addEventListener('mouseenter', (e) => {
            const title = e.currentTarget.getAttribute('title');
            if (title) {
                const tooltip = document.createElement('div');
                tooltip.className = 'tooltip';
                tooltip.textContent = title;
                document.body.appendChild(tooltip);
                
                const rect = e.currentTarget.getBoundingClientRect();
                tooltip.style.cssText = `
                    position: fixed;
                    background: rgba(0, 0, 0, 0.8);
                    color: white;
                    padding: 8px 12px;
                    border-radius: 6px;
                    font-size: 12px;
                    z-index: 10000;
                    top: ${rect.bottom + 5}px;
                    left: ${rect.left}px;
                    white-space: nowrap;
                    pointer-events: none;
                `;
                
                e.currentTarget.setAttribute('data-tooltip', title);
                e.currentTarget.removeAttribute('title');
            }
        });
        
        element.addEventListener('mouseleave', (e) => {
            const tooltip = document.querySelector('.tooltip');
            if (tooltip) {
                tooltip.remove();
            }
            
            const title = e.currentTarget.getAttribute('data-tooltip');
            if (title) {
                e.currentTarget.setAttribute('title', title);
                e.currentTarget.removeAttribute('data-tooltip');
            }
        });
    });
});