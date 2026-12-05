import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, SkipForward } from 'lucide-react';
import './JourneyReels.css';

// Hosted videos. Played in this order: REEL6 -> REEL1 -> REEL6 ...
const REELS = [
  'https://vedanmart.com/videos/REEL6.mp4',
  'https://vedanmart.com/videos/REEL1.mp4',
];

export default function JourneyReels() {
  const [activeIndex, setActiveIndex] = useState(0);
  // Browsers only allow autoplay when muted, so we start muted and let the visitor turn sound ON.
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const frameRef = useRef(null);
  const videoRefs = useRef([]);
  const mutedRef = useRef(true);        // latest mute value, readable inside effects/handlers
  const userPausedRef = useRef(false);  // true when the visitor paused on purpose
  const inViewRef = useRef(true);       // true while the reel is visible on screen

  const getActive = useCallback(() => videoRefs.current[activeIndex], [activeIndex]);

  const safePlay = useCallback((video) => {
    if (!video) return;
    const p = video.play();
    if (p && typeof p.catch === 'function') {
      p.catch((err) => {
        // Only fall back to muted if the browser blocked sound.
        // (A slow network or a quick pause must not turn the sound off.)
        if (err && err.name === 'NotAllowedError' && !video.muted) {
          video.muted = true;
          mutedRef.current = true;
          setIsMuted(true);
          video.play().catch(() => {});
        }
      });
    }
  }, []);

  // Whenever the active reel changes: only that reel plays, from the start, with the current sound setting
  useEffect(() => {
    videoRefs.current.forEach((video, i) => {
      if (!video) return;
      if (i === activeIndex) {
        if (video.currentTime > 0) video.currentTime = 0;
        video.muted = mutedRef.current;
        video.volume = 1;
        setProgress(0);
        if (!userPausedRef.current && inViewRef.current) safePlay(video);
        setIsPlaying(!video.paused);
      } else {
        video.pause();
        video.muted = true;
      }
    });
  }, [activeIndex, safePlay]);

  // Pause when the reel scrolls out of view (so sound never plays from off-screen), resume when back
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
        const video = videoRefs.current[activeIndex];
        if (!video) return;
        if (entry.isIntersecting) {
          if (!userPausedRef.current) safePlay(video);
        } else {
          video.pause();
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, [activeIndex, safePlay]);

  // ---- Controls ----
  const toggleMute = () => {
    const video = getActive();
    const next = !mutedRef.current;
    mutedRef.current = next;
    setIsMuted(next);
    if (video) {
      // Set directly inside the click so the browser accepts "unmute" as a user gesture
      video.muted = next;
      video.volume = 1;
      if (!next && video.paused && !userPausedRef.current) safePlay(video);
    }
  };

  const togglePlay = () => {
    const video = getActive();
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      safePlay(video);
    } else {
      userPausedRef.current = true;
      video.pause();
    }
  };

  const nextReel = () => setActiveIndex((prev) => (prev + 1) % REELS.length);

  const handleSeek = (e) => {
    const video = getActive();
    if (!video || !video.duration) return;
    const pct = Number(e.target.value);
    video.currentTime = (pct / 100) * video.duration;
    setProgress(pct);
  };

  // ---- Video events (only the active reel updates the UI) ----
  const handleTimeUpdate = (index) => (e) => {
    if (index !== activeIndex) return;
    const v = e.currentTarget;
    if (v.duration) setProgress((v.currentTime / v.duration) * 100);
  };
  const handlePlay = (index) => () => { if (index === activeIndex) setIsPlaying(true); };
  const handlePause = (index) => () => { if (index === activeIndex) setIsPlaying(false); };

  // When a reel finishes, move to the other reel (only one reel plays at a time)
  const handleEnded = (index) => () => { if (index === activeIndex) nextReel(); };

  // Load only the playing reel first; start loading the next one after the halfway point
  const getPreload = (index) => {
    if (index === activeIndex) return 'auto';
    const isNext = index === (activeIndex + 1) % REELS.length;
    return isNext && progress > 50 ? 'auto' : 'metadata';
  };

  return (
    <section className="journey-reels">
      {/* Left Column: Founder Story Text */}
      <div className="journey-reels-text">
        <h3 className="journey-reels-title">
          The First Employee. The Driving Force.
        </h3>
        <p className="journey-reels-body">
          He never lets today&apos;s limits define tomorrow&apos;s possibilities. With a
          curious mind, a clear vision and an unwavering drive, he turns ideas into
          progress. For him, every milestone is a stepping stone to something greater.
          His journey reflects a simple belief: the best is always yet to come.
        </p>
        <p className="journey-reels-closing">
          FROM SOIL, THROUGH FARMERS, TO CONSUMERS.
        </p>
      </div>

      {/* Right Column: Compact Founder Video Reel with controls */}
      <div className="journey-reels-frame" ref={frameRef}>
        {REELS.map((src, index) => (
          <video
            key={src}
            ref={(el) => (videoRefs.current[index] = el)}
            src={src}
            className={`journey-reel ${index === activeIndex ? 'is-active' : ''}`}
            muted
            autoPlay={index === 0}
            playsInline
            preload={getPreload(index)}
            onClick={index === activeIndex ? togglePlay : undefined}
            onTimeUpdate={handleTimeUpdate(index)}
            onPlay={handlePlay(index)}
            onPause={handlePause(index)}
            onEnded={handleEnded(index)}
            aria-label={`Dharani Herbbals journey reel ${index + 1}`}
          />
        ))}

        {/* Sound ON / OFF */}
        <button
          type="button"
          className={`journey-reel-sound ${isMuted ? 'is-muted' : ''}`}
          onClick={toggleMute}
          aria-label={isMuted ? 'Turn sound on' : 'Turn sound off'}
          aria-pressed={!isMuted}
        >
          {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          <span>{isMuted ? 'Sound off' : 'Sound on'}</span>
        </button>

        {/* Media controller bar */}
        <div className="journey-reel-controls">
          <button
            type="button"
            className="journey-reel-btn"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause video' : 'Play video'}
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </button>

          <input
            type="range"
            className="journey-reel-seek"
            min="0"
            max="100"
            step="0.1"
            value={progress}
            onChange={handleSeek}
            aria-label="Seek video"
            style={{ '--seek-progress': `${progress}%` }}
          />

          <button
            type="button"
            className="journey-reel-btn"
            onClick={nextReel}
            aria-label="Next video"
          >
            <SkipForward size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
