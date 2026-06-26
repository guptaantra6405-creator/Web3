/* ==========================================================================
   Stellar Journey - Web3 Wallet Engine & Starfield Animation
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initStarsBackground();
    initWeb3Connection();
});

/* ==========================================================================
   1. Interactive Cosmic Canvas Background (Starfield)
   ========================================================================== */
function initStarsBackground() {
    const canvas = document.getElementById('stars-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let stars = [];
    const starCount = 120;
    let mouse = { x: null, y: null, radius: 150 };

    // Set canvas sizing
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Track mouse position
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // Star Object Creator
    class Star {
        constructor() {
            this.reset();
            // Start at random coordinates across screen initially
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = Math.random() * 0.15 - 0.075;
            this.speedY = Math.random() * 0.15 - 0.075;
            this.alpha = Math.random() * 0.5 + 0.3;
            this.glow = Math.random() > 0.8;
            this.glowSpeed = Math.random() * 0.02 + 0.005;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            // Screen boundaries wrap
            if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
                this.reset();
            }

            // Twinkle glow
            if (this.glow) {
                this.alpha += this.glowSpeed;
                if (this.alpha > 0.95 || this.alpha < 0.2) {
                    this.glowSpeed = -this.glowSpeed;
                }
            }
        }

        draw() {
            ctx.save();
            ctx.globalAlpha = Math.max(0.1, Math.min(this.alpha, 1));
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();

            // Render flare for larger stars
            if (this.size > 1.8) {
                ctx.shadowBlur = 8;
                ctx.shadowColor = '#00f2fe';
                ctx.fillStyle = 'rgba(0, 242, 254, 0.4)';
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size * 1.5, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }
    }

    // Initialize Star Population
    for (let i = 0; i < starCount; i++) {
        stars.push(new Star());
    }

    // Animation Loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw cosmic network lines for stars near mouse
        if (mouse.x !== null && mouse.y !== null) {
            ctx.save();
            ctx.lineWidth = 0.5;
            for (let i = 0; i < stars.length; i++) {
                const s = stars[i];
                const dx = mouse.x - s.x;
                const dy = mouse.y - s.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < mouse.radius) {
                    // Draw connections to mouse
                    const opacity = (1 - dist / mouse.radius) * 0.15;
                    ctx.strokeStyle = `rgba(139, 92, 246, ${opacity})`;
                    ctx.beginPath();
                    ctx.moveTo(s.x, s.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                }
            }
            ctx.restore();
        }

        // Update and draw stars
        stars.forEach(star => {
            star.update();
            star.draw();
        });

        requestAnimationFrame(animate);
    }
    animate();
}

/* ==========================================================================
   2. Web3 Connection Logic & MetaMask Integration
   ========================================================================== */
function initWeb3Connection() {
    // DOM Elements
    const connectTriggers = document.querySelectorAll('.connect-wallet-trigger');
    const disconnectBtn = document.getElementById('disconnect-btn');
    
    const panelDisconnected = document.getElementById('panel-disconnected');
    const panelConnected = document.getElementById('panel-connected');
    
    const navConnectBtn = document.getElementById('nav-connect-btn');
    const navWalletBadge = document.getElementById('nav-wallet-badge');
    const navWalletAddress = document.getElementById('nav-wallet-address');
    
    const walletAddressDisplay = document.getElementById('wallet-address-display');
    const walletBalanceDisplay = document.getElementById('wallet-balance-display');
    const walletNetworkDisplay = document.getElementById('wallet-network-display');
    
    const copyAddressBtn = document.getElementById('copy-address-btn');
    const iconCopy = document.getElementById('icon-copy');
    const iconCheck = document.getElementById('icon-check');
    
    const gaugeFill = document.getElementById('gauge-fill');
    const gaugePercentage = document.getElementById('gauge-percentage');
    const gaugeWarning = document.getElementById('gauge-warning');
    const latencyText = document.getElementById('latency-text');

    // Milestones Elements
    const mission1 = document.getElementById('mission-1');
    const mission2 = document.getElementById('mission-2');
    const mission3 = document.getElementById('mission-3');

    // App State variables
    let userAddress = null;
    let autoConnectAttempted = false;

    // Check if MetaMask is installed
    const isMetaMaskInstalled = () => {
        return typeof window.ethereum !== 'undefined';
    };

    // Chain Mapping
    const getNetworkName = (chainId) => {
        const hex = chainId.toLowerCase();
        switch (hex) {
            case '0x1': return 'Ethereum Mainnet';
            case '0x5': return 'Goerli Testnet';
            case '0xaa36a7': return 'Sepolia Testnet';
            case '0x89': return 'Polygon Mainnet';
            case '0x13881': return 'Polygon Mumbai';
            case '0xa4b1': return 'Arbitrum One';
            case '0xa': return 'Optimism Mainnet';
            case '0x539': return 'Hardhat Localhost';
            case '0x7a69': return 'Localhost 8545';
            default: return `Custom Network (${hex})`;
        }
    };

    // Format address to: 0x1234...abcd
    const formatAddress = (addr) => {
        if (!addr) return '';
        return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
    };

    // Fetch account telemetry
    async function updateTelemetry(address) {
        if (!isMetaMaskInstalled()) return;
        
        try {
            // Get balance in Hex
            const balanceHex = await window.ethereum.request({
                method: 'eth_getBalance',
                params: [address, 'latest']
            });

            // Convert Hex (Wei) to decimal Ether
            const wei = BigInt(balanceHex);
            const eth = Number(wei) / 1e18;
            const formattedBalance = eth.toFixed(4);

            // Get Current Network/Chain ID
            const chainId = await window.ethereum.request({
                method: 'eth_chainId'
            });
            const networkName = getNetworkName(chainId);

            // 1. Update text displays
            walletAddressDisplay.textContent = formatAddress(address);
            walletBalanceDisplay.textContent = `${formattedBalance} ETH`;
            walletNetworkDisplay.textContent = networkName;
            
            navWalletAddress.textContent = formatAddress(address);

            // 2. Calibrate Thruster Fuel Gauge
            // Max tank capacity is set to 0.05 ETH for UI scaling demonstration
            const targetCapacity = 0.05;
            let percentage = Math.min(100, Math.max(0, (eth / targetCapacity) * 100));
            
            // Round it up
            percentage = Math.round(percentage);
            
            gaugeFill.style.width = `${percentage}%`;
            gaugePercentage.textContent = `${percentage}%`;

            // Warn if fuel is dry
            if (eth < 0.001) {
                gaugeWarning.classList.remove('hidden');
                gaugeFill.style.background = 'linear-gradient(90deg, #ff4a5a 0%, #ff2a85 100%)';
                gaugeFill.style.boxShadow = '0 0 10px rgba(255, 74, 90, 0.6)';
            } else {
                gaugeWarning.classList.add('hidden');
                gaugeFill.style.background = 'linear-gradient(90deg, var(--color-cyan) 0%, var(--color-green) 100%)';
                gaugeFill.style.boxShadow = '0 0 10px rgba(0, 245, 160, 0.5)';
            }

            // 3. Update Milestones Board States
            // Milestone 1: Connected (already completed since we have address)
            mission1.className = "mission-card completed";
            mission1.querySelector('.mission-badge-status').textContent = "COMPLETED";
            mission1.querySelector('.mission-badge-status').className = "mission-badge-status status-completed";

            // Milestone 2: Thruster Core (requires > 0.001 ETH balance)
            if (eth >= 0.001) {
                mission2.className = "mission-card completed";
                mission2.querySelector('.mission-badge-status').textContent = "COMPLETED";
                mission2.querySelector('.mission-badge-status').className = "mission-badge-status status-completed";
                
                // Toggle Lock/Unlock SVG
                mission2.querySelector('.lock-svg').classList.add('hidden');
                mission2.querySelector('.unlock-svg').classList.remove('hidden');
                
                // Milestone 3: Warp Drive Mastery (Unlockable since step 2 is passed)
                mission3.className = "mission-card unlocked";
                mission3.querySelector('.mission-badge-status').textContent = "UNLOCKED / ACTIVE";
                mission3.querySelector('.mission-badge-status').className = "mission-badge-status status-unlocked";
                
                mission3.querySelector('.lock-svg').classList.add('hidden');
                mission3.querySelector('.unlock-svg').classList.remove('hidden');
            } else {
                // If connected but fuel is low
                mission2.className = "mission-card unlocked";
                mission2.querySelector('.mission-badge-status').textContent = "UNLOCKED / ACTIVE";
                mission2.querySelector('.mission-badge-status').className = "mission-badge-status status-unlocked";
                mission2.querySelector('.lock-svg').classList.add('hidden');
                mission2.querySelector('.unlock-svg').classList.remove('hidden');

                mission3.className = "mission-card locked";
                mission3.querySelector('.mission-badge-status').textContent = "LOCKED";
                mission3.querySelector('.mission-badge-status').className = "mission-badge-status status-locked";
                mission3.querySelector('.lock-svg').classList.remove('hidden');
                mission3.querySelector('.unlock-svg').classList.add('hidden');
            }

            // Simulate ping latency variations for cyberpunk aesthetic
            const startTime = performance.now();
            // Just a visual random jitter of network speeds (15-60ms range)
            latencyText.textContent = `${Math.floor(Math.random() * 45 + 15)} ms`;

        } catch (error) {
            console.error("Telemetry fetch failed", error);
            showToast("Telemetry Alert", "Failed to retrieve wallet metrics.", "warning");
        }
    }

    // Connect wallet handler
    async function connectWallet() {
        if (!isMetaMaskInstalled()) {
            showToast(
                "MetaMask Required", 
                "MetaMask extension is missing. Please download it from metamask.io.", 
                "warning"
            );
            return;
        }

        try {
            showToast("Quantum Link", "Opening MetaMask connection bridge...", "info");
            
            // Request accounts
            const accounts = await window.ethereum.request({ 
                method: 'eth_requestAccounts' 
            });

            if (accounts.length > 0) {
                userAddress = accounts[0];
                localStorage.setItem('wallet_autoconnect', 'true');
                
                // Run transition
                transitionToConnected(userAddress);
                showToast("Link Secured", "Wallet connected! Welcome aboard, Commander.", "success");
            }
        } catch (error) {
            console.error("Connection failed", error);
            if (error.code === 4001) {
                showToast("Link Aborted", "User declined wallet authentication request.", "warning");
            } else {
                showToast("Connection Error", error.message || "An error occurred during link authorization.", "warning");
            }
        }
    }

    // Clear session details / revert states
    function disconnectWallet() {
        userAddress = null;
        localStorage.removeItem('wallet_autoconnect');
        
        // UI revert
        panelConnected.classList.add('hidden');
        panelDisconnected.classList.remove('hidden');
        
        navWalletBadge.classList.add('hidden');
        navConnectBtn.classList.remove('hidden');

        // Reset Milestones to offline states
        mission1.className = "mission-card completed";
        mission1.querySelector('.mission-badge-status').textContent = "COMPLETED";
        
        mission2.className = "mission-card locked";
        mission2.querySelector('.mission-badge-status').textContent = "LOCKED";
        mission2.querySelector('.lock-svg').classList.remove('hidden');
        mission2.querySelector('.unlock-svg').classList.add('hidden');
        
        mission3.className = "mission-card locked";
        mission3.querySelector('.mission-badge-status').textContent = "LOCKED";
        mission3.querySelector('.lock-svg').classList.remove('hidden');
        mission3.querySelector('.unlock-svg').classList.add('hidden');

        showToast("Link Severed", "Wallet disconnected. Neural connection offline.", "info");
    }

    // Core state transitions
    function transitionToConnected(address) {
        panelDisconnected.classList.add('hidden');
        panelConnected.classList.remove('hidden');
        
        navConnectBtn.classList.add('hidden');
        navWalletBadge.classList.remove('hidden');

        updateTelemetry(address);
    }

    // Auto-Connect routine (On reload)
    async function autoConnect() {
        if (localStorage.getItem('wallet_autoconnect') === 'true' && isMetaMaskInstalled()) {
            try {
                // Query authorized accounts first without triggering popup
                const accounts = await window.ethereum.request({ 
                    method: 'eth_accounts' 
                });
                
                if (accounts.length > 0) {
                    userAddress = accounts[0];
                    transitionToConnected(userAddress);
                } else {
                    localStorage.removeItem('wallet_autoconnect');
                }
            } catch (err) {
                console.error("Auto connect routine failed", err);
            }
        }
    }

    // Initial Trigger Call
    autoConnect();

    // MetaMask Event Watchers
    if (isMetaMaskInstalled()) {
        // Watch for accounts swap
        window.ethereum.on('accountsChanged', (accounts) => {
            if (accounts.length > 0) {
                userAddress = accounts[0];
                transitionToConnected(userAddress);
                showToast("Account Modified", `Active account updated.`, "success");
            } else {
                disconnectWallet();
            }
        });

        // Watch for chain swap
        window.ethereum.on('chainChanged', (chainId) => {
            // Standard EIP-1193 recommendation: reload the entire page
            window.location.reload();
        });
    }

    // Set Listeners
    connectTriggers.forEach(btn => {
        btn.addEventListener('click', connectWallet);
    });

    disconnectBtn.addEventListener('click', disconnectWallet);

    // Clipboard feature
    copyAddressBtn.addEventListener('click', () => {
        if (!userAddress) return;
        
        navigator.clipboard.writeText(userAddress).then(() => {
            // Toggle copy icon states
            iconCopy.classList.add('hidden');
            iconCheck.classList.remove('hidden');
            
            showToast("Data Synced", "Wallet address copied to clipboard.", "success");
            
            setTimeout(() => {
                iconCopy.classList.remove('hidden');
                iconCheck.classList.add('hidden');
            }, 2000);
        }).catch(err => {
            console.error("Copy operation failed", err);
            showToast("Sync Error", "Failed to write address to clipboard.", "warning");
        });
    });
}

/* ==========================================================================
   3. Custom Toast Alert System
   ========================================================================== */
function showToast(title, message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    // Create Elements
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    // Select suitable icons
    let iconSvg = '';
    if (type === 'success') {
        iconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>`;
    } else if (type === 'warning') {
        iconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01"/></svg>`;
    } else {
        iconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
    }

    toast.innerHTML = `
        <div style="margin-top: 0.15rem; color: inherit;">
            ${iconSvg}
        </div>
        <div class="toast-content">
            <h4 class="toast-title">${title}</h4>
            <p class="toast-message">${message}</p>
        </div>
        <button class="toast-close">&times;</button>
    `;

    container.appendChild(toast);

    // Trigger visual slide in
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);

    // Click handler for dismiss button
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => {
        dismissToast(toast);
    });

    // Auto dismiss after time limit
    const autoDismiss = setTimeout(() => {
        dismissToast(toast);
    }, 4500);

    function dismissToast(el) {
        clearTimeout(autoDismiss);
        el.classList.remove('show');
        // Let transition complete, then remove node
        el.addEventListener('transitionend', () => {
            el.remove();
        });
    }
}
