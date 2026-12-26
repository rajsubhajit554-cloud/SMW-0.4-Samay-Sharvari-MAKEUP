document.addEventListener('DOMContentLoaded', () => {
    const splashScreen = document.getElementById('splashScreen');
    const container = document.querySelector('.container');
    
    // Create Confetti Container
    const confettiContainer = document.createElement('div');
    confettiContainer.className = 'confetti-container';
    document.body.appendChild(confettiContainer);

    // Falling Flowers Effect (GPU-accelerated)
    const fireConfetti = () => {
        const colors = ['#d4af37', '#f4c2c2', '#ffb6c1', '#ffc0cb', '#ffffff'];
        const particleCount = 26;
        const fragment = document.createDocumentFragment();
        const particles = [];
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.style.borderRadius = Math.random() > 0.5 ? '50%' : '50% 0 50% 50%';
            
            const size = Math.random() * 8 + 6;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.position = 'absolute';
            particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            particle.style.left = `${Math.random() * 100}vw`;
            particle.style.top = `-20px`;
            particle.style.opacity = (Math.random() * 0.5 + 0.5).toString();
            particle.style.willChange = 'transform, opacity';
            
            fragment.appendChild(particle);
            particles.push(particle);
        }

        confettiContainer.appendChild(fragment);

        particles.forEach((particle) => {
            const tx = (Math.random() - 0.5) * 180;
            const ty = window.innerHeight + 50;
            const duration = 2800 + Math.random() * 3000;
            
            const anim = particle.animate([
                { 
                    transform: 'translate3d(0, 0, 0) rotate(0deg)',
                    opacity: 1
                },
                { 
                    transform: `translate3d(${tx}px, ${ty}px, 0) rotate(${Math.random() * 540}deg)`,
                    opacity: 0
                }
            ], {
                duration: duration,
                easing: 'linear',
                fill: 'forwards'
            });
            
            anim.onfinish = () => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            };
        });
    };

    // Show Card almost immediately
    setTimeout(() => {
        container.classList.add('show-card');
    }, 100);
    
    // Banner Video Logic & Ribbon
    const bannerVideo = document.getElementById('bannerVideo');
    const ribbonContainer = document.getElementById('ribbonContainer');
    const soundToggleBtn = document.getElementById('soundToggleBtn');
    let isMuted = false;
    let photoMusic = null;

    const updateSoundButtonUI = (muted) => {
        if (!soundToggleBtn) return;
        const iconOn = soundToggleBtn.querySelector('.sound-icon-on');
        const iconOff = soundToggleBtn.querySelector('.sound-icon-off');
        if (muted) {
            if (iconOn) iconOn.style.display = 'none';
            if (iconOff) iconOff.style.display = 'block';
            soundToggleBtn.setAttribute('title', 'শব্দ চালু করুন (Unmute)');
            soundToggleBtn.setAttribute('aria-label', 'Unmute sound');
            soundToggleBtn.classList.add('is-muted');
        } else {
            if (iconOn) iconOn.style.display = 'block';
            if (iconOff) iconOff.style.display = 'none';
            soundToggleBtn.setAttribute('title', 'শব্দ বন্ধ করুন (Mute)');
            soundToggleBtn.setAttribute('aria-label', 'Mute sound');
            soundToggleBtn.classList.remove('is-muted');
        }
    };

    if (soundToggleBtn) {
        soundToggleBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Don't trigger ribbon click or video interactions
            isMuted = !isMuted;
            if (bannerVideo) bannerVideo.muted = isMuted;
            if (photoMusic) photoMusic.muted = isMuted;
            updateSoundButtonUI(isMuted);
        });
    }

    if (bannerVideo) {
        const couplePhotos = document.getElementById('couplePhotos');

        document.addEventListener("visibilitychange", () => {
            if (document.hidden) {
                if (photoMusic) photoMusic.pause();
                if (bannerVideo) bannerVideo.pause();
            } else {
                if (couplePhotos && couplePhotos.style.display === 'block') {
                    if (photoMusic) photoMusic.play().catch(e => console.log(e));
                } else if (ribbonContainer && ribbonContainer.style.display === 'none') {
                    if (bannerVideo) bannerVideo.play().catch(e => console.log(e));
                }
            }
        });

        // Ribbon Logic
        if (ribbonContainer) {
            const cutRibbon = () => {
                if (ribbonContainer.classList.contains('cut')) return;

                // Fire the flower/confetti effect
                fireConfetti();

                // Add the cut class to trigger CSS animations
                ribbonContainer.classList.add('cut');
                ribbonContainer.style.pointerEvents = 'none';

                // Immediately unblur and start playing video on user tap (instant start & keeps user-gesture)
                bannerVideo.style.filter = 'blur(0px)';
                bannerVideo.muted = isMuted;
                bannerVideo.play().catch(e => {
                    // If autoplay with sound was blocked by browser
                    bannerVideo.muted = true;
                    isMuted = true;
                    updateSoundButtonUI(true);
                    bannerVideo.play();
                });

                // Fade out ribbon quickly as it opens
                setTimeout(() => {
                    ribbonContainer.style.transition = "opacity 0.3s ease";
                    ribbonContainer.style.opacity = '0';

                    setTimeout(() => {
                        ribbonContainer.style.display = 'none';
                    }, 300);
                }, 150);

                // Show couple photos after video ends
                bannerVideo.addEventListener('ended', () => {
                    const couplePhotos = document.getElementById('couplePhotos');
                    const coupleImgs = document.querySelectorAll('.couple-img');
                    
                    if (couplePhotos && coupleImgs.length > 0) {
                        // Hide video
                        bannerVideo.style.display = 'none';
                        // Show photos container
                        couplePhotos.style.display = 'block';
                        
                        // Play background music for photos
                        if (!photoMusic) {
                            photoMusic = new Audio('bengali_wedding_music.mp3');
                            photoMusic.loop = true;
                        }
                        photoMusic.muted = isMuted;
                        photoMusic.play().catch(e => console.log("Audio play failed:", e));
                        
                        // Cycle through images with crossfade
                        let currentImgIndex = 0;
                        setInterval(() => {
                            coupleImgs[currentImgIndex].classList.remove('active');
                            currentImgIndex = (currentImgIndex + 1) % coupleImgs.length;
                            coupleImgs[currentImgIndex].classList.add('active');
                        }, 3000); // Change image every 3 seconds
                    }
                }, { once: true });
            };

            ribbonContainer.addEventListener('click', cutRibbon);
        }

        // Expand Video Logic
        const expandBtn = document.getElementById('expandVideoBtn');
        const unluckyContainer = document.getElementById('unluckyContainer');
        
        if (expandBtn && unluckyContainer) {
            unluckyVideo.addEventListener('ended', () => {
                unluckyContainer.classList.remove('expanded');
                expandBtn.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>';
            });

            expandBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                unluckyContainer.classList.toggle('expanded');
                
                if (unluckyContainer.classList.contains('expanded')) {
                    expandBtn.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/></svg>';
                } else {
                    expandBtn.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>';
                }
            });
        }
    }
});
