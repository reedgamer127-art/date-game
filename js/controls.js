// ============================================================
//  DUAL LAPTOP + PHONE CONTROLS
//  Keyboard (WASD / Arrows / Shift / E / Space) + Mouse Drag
//  Orbit + Scroll Zoom + Mobile Floating Joystick + Touch Drag
//  + Pinch Zoom + Contextual Interact Button.
// ============================================================

export class ControlsManager {
  constructor(canvas, onInteract) {
    this.canvas = canvas;
    this.onInteract = onInteract;

    this.keys = new Set();
    this.moveX = 0;
    this.moveY = 0;
    this.sprint = false;

    this.camYaw = Math.PI; // Facing into North Wing initially
    this.camPitch = 0.24;
    this.camDist = 5.4;

    this.dragging = false;
    this.lastX = 0;
    this.lastY = 0;
    this.lookTouchId = null;
    this.pinchDist = null;
    this.dragMoved = false;

    this.isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    this.joystickVec = { x: 0, y: 0 };
    this.joystickActiveId = null;
    this.joystickOrigin = { x: 0, y: 0 };

    this.touchControlsEl = document.getElementById("touch-controls");
    this.joyZone = document.getElementById("joystick-zone");
    this.joyKnob = document.getElementById("joystick-knob");
    this.touchInteractBtn = document.getElementById("touch-interact");

    this.onSkyTap = null; // optional callback for post-finale fireworks
    this._bindEvents();
  }

  setTouchVisible(show) {
    if (!this.touchControlsEl) return;
    if (show && this.isTouch) {
      this.touchControlsEl.classList.remove("hidden");
    } else {
      this.touchControlsEl.classList.add("hidden");
    }
  }

  _bindEvents() {
    window.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const code = e.code;
      this.keys.add(code);
      if (code === "KeyE" || code === "Enter" || code === "Space") {
        if (this.onInteract) this.onInteract();
      }
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
        e.preventDefault();
      }
    });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });

    // Mouse drag to orbit camera
    this.canvas.addEventListener("mousedown", (e) => {
      this.dragging = true;
      this.dragMoved = false;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    });

    window.addEventListener("mousemove", (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      if (Math.abs(dx) + Math.abs(dy) > 2) this.dragMoved = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      this.camYaw -= dx * 0.0055;
      this.camPitch = Math.max(-0.28, Math.min(0.95, this.camPitch + dy * 0.0045));
    });

    window.addEventListener("mouseup", (e) => {
      if (this.dragging && !this.dragMoved && this.onSkyTap) {
        this.onSkyTap(e.clientX, e.clientY);
      }
      this.dragging = false;
    });

    // Scroll wheel zoom
    this.canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        this.camDist = Math.max(2.6, Math.min(9.5, this.camDist + e.deltaY * 0.004));
      },
      { passive: false }
    );

    // Touch orbit & pinch zoom on canvas
    this.canvas.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length === 2) {
          this.pinchDist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          return;
        }
        const t = e.changedTouches[0];
        if (this.lookTouchId === null && t.identifier !== this.joystickActiveId) {
          this.lookTouchId = t.identifier;
          this.lastX = t.clientX;
          this.lastY = t.clientY;
          this.dragMoved = false;
        }
      },
      { passive: true }
    );

    this.canvas.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches.length === 2 && this.pinchDist !== null) {
          const d = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          this.camDist = Math.max(2.6, Math.min(9.5, this.camDist - (d - this.pinchDist) * 0.015));
          this.pinchDist = d;
          return;
        }
        for (const t of e.changedTouches) {
          if (t.identifier === this.lookTouchId) {
            const dx = t.clientX - this.lastX;
            const dy = t.clientY - this.lastY;
            if (Math.abs(dx) + Math.abs(dy) > 3) this.dragMoved = true;
            this.lastX = t.clientX;
            this.lastY = t.clientY;
            this.camYaw -= dx * 0.007;
            this.camPitch = Math.max(-0.28, Math.min(0.95, this.camPitch + dy * 0.0055));
          }
        }
      },
      { passive: true }
    );

    this.canvas.addEventListener(
      "touchend",
      (e) => {
        if (e.touches.length < 2) this.pinchDist = null;
        for (const t of e.changedTouches) {
          if (t.identifier === this.lookTouchId) {
            if (!this.dragMoved && this.onSkyTap) {
              this.onSkyTap(t.clientX, t.clientY);
            }
            this.lookTouchId = null;
          }
        }
      },
      { passive: true }
    );

    // Virtual Joystick
    if (this.joyZone) {
      const updateKnob = (dx, dy) => {
        const maxR = 38;
        const dist = Math.hypot(dx, dy);
        const clamped = Math.min(dist, maxR);
        const ang = Math.atan2(dy, dx);
        const kx = Math.cos(ang) * clamped;
        const ky = Math.sin(ang) * clamped;
        this.joyKnob.style.transform = `translate(${kx}px, ${ky}px)`;
        this.joystickVec.x = kx / maxR;
        this.joystickVec.y = ky / maxR;
      };

      this.joyZone.addEventListener(
        "touchstart",
        (e) => {
          const t = e.changedTouches[0];
          const rect = this.joyZone.getBoundingClientRect();
          this.joystickActiveId = t.identifier;
          this.joystickOrigin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
          updateKnob(t.clientX - this.joystickOrigin.x, t.clientY - this.joystickOrigin.y);
          e.stopPropagation();
        },
        { passive: true }
      );

      this.joyZone.addEventListener(
        "touchmove",
        (e) => {
          for (const t of e.changedTouches) {
            if (t.identifier === this.joystickActiveId) {
              updateKnob(t.clientX - this.joystickOrigin.x, t.clientY - this.joystickOrigin.y);
              e.stopPropagation();
            }
          }
        },
        { passive: true }
      );

      const endJoy = (e) => {
        for (const t of e.changedTouches) {
          if (t.identifier === this.joystickActiveId) {
            this.joystickActiveId = null;
            this.joystickVec.x = 0;
            this.joystickVec.y = 0;
            this.joyKnob.style.transform = "translate(0px, 0px)";
          }
        }
      };
      this.joyZone.addEventListener("touchend", endJoy, { passive: true });
      this.joyZone.addEventListener("touchcancel", endJoy, { passive: true });
    }

    if (this.touchInteractBtn) {
      this.touchInteractBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (this.onInteract) this.onInteract();
      });
    }
  }

  sample() {
    let x = this.joystickVec.x;
    let y = this.joystickVec.y;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) y -= 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) y += 1;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) x -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) x += 1;
    if (this.keys.has("KeyQ")) this.camYaw += 0.032;

    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    this.moveX = x;
    this.moveY = y;
    this.sprint = this.keys.has("ShiftLeft") || this.keys.has("ShiftRight");
    return { x, y, mag: Math.min(1, len), sprint: this.sprint };
  }
}
