import { motion, useMotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import "./GravitySliderSection.css";

export default function DragmeSlider({ isOverlapping, setIsOverlapping }) {
  const [dragConstraints, setDragConstraints] = useState({ left: 0, right: 0 });
  const containerRef = useRef(null);
  const handleRef = useRef(null);

  // Motion value for x tracking
  const x = useMotionValue(0);

  // Calculate matching horizontal bounds for parent container and child dragme size
  const updateSize = () => {
    if (containerRef.current && handleRef.current) {
      const containerW = containerRef.current.offsetWidth;
      const handleW = handleRef.current.offsetWidth;
      setDragConstraints({ left: 0, right: containerW - handleW });
    }
  };

  useEffect(() => {
    updateSize();
    const t = setTimeout(updateSize, 100);
    window.addEventListener("resize", updateSize);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", updateSize);
    };
  }, []);

  // Monitor position in real time using highly robust global pointer and drag events
  useEffect(() => {
    const checkOverlap = () => {
      if (containerRef.current && handleRef.current) {
        const endEl = containerRef.current.querySelector(".dragme-end-anchor");
        if (endEl) {
          const handleRect = handleRef.current.getBoundingClientRect();
          const endRect = endEl.getBoundingClientRect();
          // We set isOverlapping when the right bound of the handle touches or passes the end anchor left side
          const check = handleRect.right >= (endRect.left - 4);
          if (check !== isOverlapping) {
            setIsOverlapping(check);
          }
        }
      }
    };

    // Attach listeners on mouse, pointer, and touch moves to ensure immediate real-time synchronization
    window.addEventListener("pointermove", checkOverlap);
    window.addEventListener("mousemove", checkOverlap);
    window.addEventListener("touchmove", checkOverlap);
    
    // Initial calculation check
    checkOverlap();

    return () => {
      window.removeEventListener("pointermove", checkOverlap);
      window.removeEventListener("mousemove", checkOverlap);
      window.removeEventListener("touchmove", checkOverlap);
    };
  }, [setIsOverlapping, isOverlapping]);

  return (
    <div
      ref={containerRef}
      className="dragme-container"
    >
      {/* Dashed horizontal vector slider tracks */}
      <div className="dragme-track" />

      {/* Guide sliding prompt text */}
      <span
        className="dragme-prompt"
        style={{
          opacity: isOverlapping ? 0 : 0.6,
        }}
      >
        TURN ON THE LIGHTS
      </span>

      {/* Target sliding controller handle */}
      <motion.div
        ref={handleRef}
        drag="x"
        dragConstraints={dragConstraints}
        dragElastic={0}
        dragMomentum={false}
        style={{ x }}
        className="dragme-handle"
      >
        {/* Infinite rotating dash pattern */}
        <div className="cir" />
        
        {/* Visual SVGs */}
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 700">
          <g id="Ellipse_1" data-name="Ellipse 1">
            <circle cx="350" cy="350" r="350" fill="none" stroke="#ff9823" strokeWidth="20" strokeLinecap="round" strokeDasharray="1081" />
            <circle cx="350" cy="350" r="342.5" fill="none" />
          </g>
        </svg>

        {/* Arrow icon shown when in Sleep Mode (left side) using non-unmounting opacity control to prevent pointer loss */}
        <ArrowRight
          className="arrow-icon"
          style={{ opacity: isOverlapping ? 0 : 1 }}
        />

        {/* "C" text shown in Light Mode (right side) matching screenshot 2 using non-unmounting opacity control */}
        <span 
          className="c-text"
          style={{ opacity: isOverlapping ? 1 : 0 }}
        >
          C
        </span>
      </motion.div>

      {/* Extreme Right Circle Endpoint */}
      <div className="end-reach">
        <div
          className="on-cir"
          style={{
            backgroundColor: isOverlapping ? "#ffffff" : "#ff9823",
            transform: isOverlapping ? "scale(1.2)" : "scale(1)",
          }}
        />
      </div>

      {/* Invisible math anchor collision tracker */}
      <div className="dragme-end-anchor" />
    </div>
  );
}
