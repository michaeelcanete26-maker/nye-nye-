
onload = () => {
  const loadTimeout = setTimeout(() => {
    document.body.classList.remove("not-loaded");
    
    const flowers = document.querySelectorAll('.flower');
    flowers.forEach((flower, index) => {
      flower.style.animationDelay = `${index * 0.3}s`;
    });
    
    clearTimeout(loadTimeout);
  }, 1000);

  // --- AUDIO & ROMANTIC EFFECTS SYSTEM ---
  const audio = document.getElementById('bg-audio');
  const toggleBtn = document.getElementById('player-toggle');
  const statusText = document.getElementById('track-status');
  const heartsContainer = document.getElementById('hearts-container');
  const butterfliesContainer = document.getElementById('butterflies-container');
  const lyricDisplay = document.getElementById('lyrics-line');
  let loveInterval = null;
  let butterflyInterval = null;
  let petInterval = null;

  // Inject directional animal animations dynamically to guarantee it works without editing CSS
  if (!document.getElementById('pet-direction-styles')) {
    const style = document.createElement('style');
    style.id = 'pet-direction-styles';
    style.innerHTML = `
      .pet-run-from-left {
        left: -120px;
        animation: pet-run-left-to-right linear forwards;
      }
      .pet-run-from-right {
        right: -120px;
        animation: pet-run-right-to-left linear forwards;
      }
      @keyframes pet-run-left-to-right {
        0% { transform: translateX(0) scale(var(--pet-scale, 1)); opacity: 0; }
        5% { opacity: 0.85; }
        90% { opacity: 0.85; }
        100% { transform: translateX(calc(100vw + 150px)) scale(var(--pet-scale, 1)); opacity: 0; }
      }
      @keyframes pet-run-right-to-left {
        0% { transform: translateX(0) scaleX(-1) scale(var(--pet-scale, 1)); opacity: 0; }
        5% { opacity: 0.85; }
        90% { opacity: 0.85; }
        100% { transform: translateX(calc(-100vw - 150px)) scaleX(-1) scale(var(--pet-scale, 1)); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }

  // --- MOUSE-REACTIVE INTERACTIVE WIND SYSTEM ---
  document.addEventListener('mousemove', (e) => {
    const xOffset = (e.clientX / window.innerWidth) * 2 - 1; // Produces float between -1.0 and 1.0
    document.documentElement.style.setProperty('--mouse-wind', `${xOffset * 6}deg`);
  });

  // Support mobile tilting/touch slightly by tapping shifts
  document.addEventListener('touchmove', (e) => {
    if(e.touches.length > 0) {
      const xOffset = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
      document.documentElement.style.setProperty('--mouse-wind', `${xOffset * 6}deg`);
    }
  });

  // --- LIL EDDIE - STATUE COMPLETE LYRICS TIMELINE ---
  const lyricsTimeline = [
    { time: 0, text: " " },
    { time:  9, text: "Oh yeah, oh yeah" },
    { time: 14, text: "Yeah, ooh, yeah" },
    { time: 19, text: "When a day is said and done" },
    { time: 22, text: "In the middle of the night, and you're fast asleep, my love" },
    { time: 25, text: "Stay awake looking at your beauty" },
    { time: 27, text: "Telling myself I'm the luckiest man alive" },
    { time: 30, text: "'Cause so many times I was certain" },
    { time: 32, text: "You was gonna walk out of my life, life" },
    { time: 35, text: "Why you take such a hold of me, girl" },
    { time: 37, text: "When I'm still trying to get my act right?" },
    { time: 40, text: "What is the reason when you really could have any man you want?" },
    { time: 44, text: "I don't see what I have to offer" },
    { time: 49, text: "I should've been a season" },
    { time: 51, text: "Guess you could see I had potential" },
    { time: 54, text: "Do you know you're my miracle? (Oh yeah)" },
    { time: 58, text: "I'm like a statue" },
    { time: 60, text: "Stuck staring right at you" },
    { time: 62, text: "Got me frozen in my tracks" },
    { time: 64, text: "So amazed how you take me back" },
    { time: 67, text: "Each and every time our love collapsed" },
    { time: 69, text: "Statue" },
    { time: 70, text: "Stuck staring right at you" },
    { time: 73, text: "So when I'm lost for words" },
    { time: 75, text: "Every time I disappoint you" },
    { time: 77, text: "It's just 'cause I can't believe" },
    { time: 79, text: "That you're so beautiful" },
    { time: 82, text: "(Stuck like a statue)" },
    { time: 83, text: "Don't wanna lose you, no" },
    { time: 86, text: "(Stuck like a statue)" },
    { time: 88, text: "Ask myself why are you even with me" },
    { time: 91, text: "After all the shit I put you through?" },
    { time: 93, text: "Why did you make it hard so with me?" },
    { time: 96, text: "It's like you're living in an igloo" },
    { time: 98, text: "But baby your love is so warm it makes my shield melt down, down" },
    { time: 103, text: "And every time we're both at war you make me come around" },
    { time: 108, text: "What is the reason when you really could have any man you want?" },
    { time: 113, text: "I don't see what I have to offer" },
    { time: 118, text: "I should've been a season" },
    { time: 120, text: "Guess you could see I had potential" },
    { time: 122, text: "Do you know you're my miracle?" },
    { time: 127, text: "I'm like a statue" },
    { time: 129, text: "Stuck staring right at you" },
    { time: 131, text: "Got me frozen in my tracks" }, // FIX: Changed 'scale' key back to structural 'text' tracking format
    { time: 133, text: "So amazed how you take me back" },
    { time: 135, text: "Each and every time our love collapsed" },
    { time: 137, text: "Statue" },
    { time: 137, text: "Stuck staring right at you" },
    { time: 142, text: "So when I'm lost for words" },
    { time: 143, text: "Every time I disappoint you" },
    { time: 145, text: "It's just 'cause I can't believe" },
    { time: 147, text: "That you're so beautiful" },
    { time: 150, text: "(Stuck like a statue)" },
    { time: 152, text: "Don't wanna lose you, no" },
    { time: 155, text: "(Stuck like a statue)" },
    { time: 157, text: "And you're so beautiful" },
    { time: 160, text: "(Stuck like a statue)" },
    { time: 162, text: "Don't wanna lose you never" },
    { time: 165, text: "(Stuck like a statue)" },
    { time: 167, text: "Oh, no" },
    { time: 170, text: "Every single day of my life, I thank my lucky stars" },
    { time: 175, text: "God really had to spend extra time when he sculpted your heart" },
    { time: 179, text: "'Cause there's no explanation" },
    { time: 182, text: "Can't solve the equation" },
    { time: 185, text: "It's like you love me more than I love myself" },
    { time: 190, text: "I'm like a statue" },
    { time: 192, text: "Stuck staring right at you" },
    { time: 195, text: "Got me frozen in my tracks" },
    { time: 197, text: "So amazed how you take me back" },
    { time: 199, text: "Each and every time our love collapsed" },
    { time: 201, text: "Statue" },
    { time: 202, text: "Stuck staring right at you" },
    { time: 205, text: "So when I'm lost for words (Statue)" },
    { time: 208, text: "Every time I disappoint you" },
    { time: 209, text: "Baby, it's 'cause I can't believe ('Cause you're my statue)" },
    { time: 211, text: "That you're so beautiful (Girl, you are the reason)" },
    { time: 214, text: "Stuck like a statue (The reason for living)" },
    { time: 217, text: "Don't wanna lose you, no (The reason for breathing)" },
    { time: 219, text: "Stuck like a statue (You're so beautiful)" },
    { time: 222, text: "And you're so beautiful (And I want you to feel it)" },
    { time: 224, text: "Stuck like a statue ('Cause so bad I mean it)" },
    { time: 226, text: "Don't wanna lose you, no (You're the reason for breathing)" },
    { time: 229, text: "Stuck like a statue (You're so beautiful)" },
    { time: 232, text: "Whoa, whoa, whoa, whoa, yeah yeah yeah yeah" },
    { time: 235, text: "When the day is said and done" },
    { time: 237, text: "In the middle of the night, and you're fast asleep, my love" },
    { time: 241, text: "I'm the luckiest man alive" },
    { time: 245, text: "   " }
  ];

  if (toggleBtn && audio) {
    toggleBtn.addEventListener('click', () => {
      if (audio.paused) {
        audio.play().then(() => {
          toggleBtn.classList.add('is-playing');
          document.body.classList.add('music-active');
          statusText.innerText = "STATUE";
          spawnLoveEffects();
        }).catch(err => {
          console.log("Audio interaction requirement triggered:", err);
          statusText.innerText = "Click again to play";
        });
      } else {
        audio.pause();
        toggleBtn.classList.remove('is-playing');
        document.body.classList.remove('music-active');
        statusText.innerText = " ";
        lyricDisplay.innerText = "";
        clearInterval(loveInterval);
        clearInterval(butterflyInterval);
        clearInterval(petInterval);
        if(butterfliesContainer) butterfliesContainer.innerHTML = "";
        
        const petsContainer = document.getElementById('pets-container');
        if(petsContainer) petsContainer.innerHTML = "";
      }
    });

    // Time tracking to swap lyric lines perfectly
    audio.addEventListener('timeupdate', () => {
      const currentTime = audio.currentTime;
      
      if (currentTime < 0.5) {
        lyricDisplay.innerText = "";
        return;
      }

      const exactLineObj = [...lyricsTimeline]
        .reverse()
        .find(line => currentTime >= line.time);

      const currentLine = exactLineObj ? exactLineObj.text : "";

      if (lyricDisplay.innerText !== currentLine) {
        lyricDisplay.style.opacity = 0; 
        setTimeout(() => {
          lyricDisplay.innerText = currentLine;
          if(currentLine.trim() !== "") {
            lyricDisplay.style.opacity = 1; 
          }
        }, 200);
      }
    });
  }

  // --- INTERACTIVE LETTER TRIGGER LOGIC (video plays first, then the letter) ---
  const openLetterBtn = document.getElementById('letter-toggle-btn');
  const closeLetterBtn = document.getElementById('close-letter-btn');
  const letterOverlay = document.getElementById('letter-overlay');
  const videoOverlay = document.getElementById('video-overlay');
  const letterVideo = document.getElementById('letter-video');
  const skipVideoBtn = document.getElementById('skip-video-btn');

  function showLetter() {
    if (letterOverlay) letterOverlay.classList.add('active');
  }

  function closeVideoAndShowLetter() {
    if (videoOverlay) videoOverlay.classList.remove('active');
    if (letterVideo) {
      letterVideo.pause();
      letterVideo.currentTime = 0;
    }
    showLetter();
  }

  if (openLetterBtn) {
    openLetterBtn.addEventListener('click', () => {
      if (videoOverlay && letterVideo && letterVideo.querySelector('source').getAttribute('src')) {
        videoOverlay.classList.add('active');
        letterVideo.currentTime = 0;
        letterVideo.play().catch(() => {
          // Autoplay was blocked (or no video file yet) - just show the letter instead
          closeVideoAndShowLetter();
        });
      } else {
        showLetter();
      }
    });
  }

  if (letterVideo) {
    letterVideo.addEventListener('ended', closeVideoAndShowLetter);
    // If the video file is missing/broken, don't get stuck - go straight to the letter
    letterVideo.addEventListener('error', closeVideoAndShowLetter);
  }

  if (skipVideoBtn) {
    skipVideoBtn.addEventListener('click', closeVideoAndShowLetter);
  }

  if (closeLetterBtn && letterOverlay) {
    closeLetterBtn.addEventListener('click', () => {
      letterOverlay.classList.remove('active');
    });

    // Close window if the user taps outside the frosted content frame
    letterOverlay.addEventListener('click', (e) => {
      if (e.target === letterOverlay) {
        letterOverlay.classList.remove('active');
      }
    });
  }

  function spawnLoveEffects() {
    clearInterval(loveInterval);
    clearInterval(butterflyInterval);
    clearInterval(petInterval);

    loveInterval = setInterval(() => {
      if (audio.paused) return;
      
      const smallHeart = document.createElement('div');
      smallHeart.className = 'floating-sparkle-heart';
      smallHeart.innerHTML = '❤️';
      
      const randomizedScale = Math.random() * 12 + 8;
      smallHeart.style.fontSize = `${randomizedScale}px`;
      smallHeart.style.left = `${Math.random() * 60 + 20}%`;
      smallHeart.style.setProperty('--drift-x', `${Math.random() * 80 - 40}px`);
      smallHeart.style.animationDuration = `${Math.random() * 2.5 + 2}s`;
      
      heartsContainer.appendChild(smallHeart);
      
      setTimeout(() => { smallHeart.remove(); }, 4000);
    }, 450);

    if (butterfliesContainer) {
      butterflyInterval = setInterval(() => {
        if (audio.paused) return;

        const butterfly = document.createElement('div');
        butterfly.className = 'magical-butterfly';
        
        butterfly.innerHTML = `
          <div class="wing wing-left"></div>
          <div class="wing wing-right"></div>
        `;
        
        const sideRandomX = Math.random() * 90 + 5; 
        const sizeFactor = Math.random() * 0.8 + 0.6; 
        const flightDuration = Math.random() * 4 + 5; 
        const flapSpeed = Math.random() * 0.15 + 0.12; 

        butterfly.style.left = `${sideRandomX}vw`;
        butterfly.style.setProperty('--scale', sizeFactor);
        butterfly.style.setProperty('--drift-x', `${Math.random() * 160 - 80}px`);
        butterfly.style.setProperty('--flap-speed', `${flapSpeed}s`);
        butterfly.style.animationDuration = `${flightDuration}s`;

        butterfliesContainer.appendChild(butterfly);

        setTimeout(() => { butterfly.remove(); }, flightDuration * 1000);
      }, 1400); 
    }

    const petsContainer = document.getElementById('pets-container');
    if (petsContainer) {
      petInterval = setInterval(() => {
        if (audio.paused) return;

        const pet = document.createElement('div');
        const isDog = Math.random() > 0.5;
        
        if (isDog) {
          pet.className = 'animated-pet dog-silhouette pet-run-from-right';
          pet.innerHTML = `
            <div class="pet-head"><div class="dog-ear"></div></div>
            <div class="pet-body"></div>
            <div class="pet-leg front-leg"></div>
            <div class="pet-leg back-leg"></div>
            <div class="pet-tail dog-tail"></div>
          `;
        } else {
          pet.className = 'animated-pet cat-silhouette pet-run-from-left';
          pet.innerHTML = `
            <div class="pet-head"><div class="cat-ear-l"></div><div class="cat-ear-r"></div></div>
            <div class="pet-body"></div>
            <div class="pet-leg front-leg"></div>
            <div class="pet-leg back-leg"></div>
            <div class="pet-tail cat-tail"></div>
          `;
        }

        const bottomY = Math.random() * 1.5 + 13.5; 
        const runDuration = Math.random() * 4 + 6; 
        const sizeScale = Math.random() * 0.25 + 0.7; 

        pet.style.bottom = `${bottomY}vmin`;
        pet.style.setProperty('--pet-scale', sizeScale);
        pet.style.animationDuration = `${runDuration}s`;

        petsContainer.appendChild(pet);

        setTimeout(() => { pet.remove(); }, runDuration * 1000);
      }, 4800);
    }
  }
};