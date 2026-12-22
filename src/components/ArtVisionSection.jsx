import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ARTVISION_CATEGORIES, ARTVISION_COLLECTION } from "../data/artemData";
import { deleteMyArtwork, fetchMyArtworks, saveMyArtwork, submitQuote } from "../lib/api";
import Footer from "./Footer";

const ARTVISION_MAX_BYTES = 5 * 1024 * 1024;
const ARTVISION_ALLOWED_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const ARTVISION_ALLOWED_EXT = /\.(jpe?g|png|webp)$/i;
const ARTVISION_FAV_KEY = "artem_clava_artvision_favs";
const ARTVISION_MY_ART_KEY = "artem_clava_my_artworks";
function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function ArtVisionSection({ isActive, onNavigate }) {
  const sectionRef = useRef(null);
  const canvasWrapRef = useRef(null);
  const canvasRef = useRef(null);
  const collectionRef = useRef(null);

  const roomInputRef = useRef(null);
  const cameraFallbackRef = useRef(null);
  const personalInputRef = useRef(null);
  const cameraVideoRef = useRef(null);

  const maskCanvasRef = useRef(document.createElement("canvas"));
  const maskedArtCanvasRef = useRef(document.createElement("canvas"));

  const [errorMsg, setErrorMsg] = useState("");
  const [collectionErrorMsg, setCollectionErrorMsg] = useState("");
  const [hasRoomImg, setHasRoomImg] = useState(false);
  const [hasArtImg, setHasArtImg] = useState(false);
  const [selectedArtId, setSelectedArtId] = useState(null);
  const [selectedArtTitle, setSelectedArtTitle] = useState("");
  const [isPersonalArt, setIsPersonalArt] = useState(false);
  const [personalUpload, setPersonalUpload] = useState(null);
  const [myArtworks, setMyArtworks] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(ARTVISION_MY_ART_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [viewMode, setViewMode] = useState("visualised");
  const [toolMode, setToolMode] = useState("move");
  const [activeFilter, setActiveFilter] = useState("All");

  const [scaleX, setScaleX] = useState(0.55);
  const [scaleY, setScaleY] = useState(0.55);
  const [lockAspect, setLockAspect] = useState(true);
  const [rotation, setRotation] = useState(0);
  const [opacity, setOpacity] = useState(1);
  const [brushSize, setBrushSize] = useState(32);
  const [maskHistoryCount, setMaskHistoryCount] = useState(0);
  const [canvasCursor, setCanvasCursor] = useState("default");
  const [frameSizeStyle, setFrameSizeStyle] = useState({ aspectRatio: "16 / 10", maxWidth: "720px" });

  const [favorites, setFavorites] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(ARTVISION_FAV_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [pendingUpload, setPendingUpload] = useState(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraStatus, setCameraStatus] = useState("Point your camera at the room wall or space, then tap Capture.");
  const [quoteModal, setQuoteModal] = useState({
    open: false,
    previewSrc: "",
    artSummary: "",
    notice: "",
    mailtoHref: ""
  });
  const [quoteForm, setQuoteForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [quoteSubmitting, setQuoteSubmitting] = useState(false);

  const galleryTrackRef = useRef(null);

  // Mutable canvas state for silky 60fps pointer drags
  const avRef = useRef({
    roomImg: null,
    roomLabel: "",
    artImg: null,
    x: 0.5,
    y: 0.46,
    scaleX: 0.55,
    scaleY: 0.55,
    lockAspect: true,
    rotation: 0,
    opacity: 1,
    brushSize: 32,
    viewMode: "visualised",
    toolMode: "move",
    maskHistory: [],
    dragging: false,
    dragAction: "move",
    dragStartDist: 1,
    dragStartScaleX: 0.55,
    dragStartScaleY: 0.55,
    dragOffsetX: 0,
    dragOffsetY: 0,
    cameraStream: null
  });

  // Sync reactive UI values into avRef
  avRef.current.scaleX = scaleX;
  avRef.current.scaleY = scaleY;
  avRef.current.lockAspect = lockAspect;
  avRef.current.rotation = rotation;
  avRef.current.opacity = opacity;
  avRef.current.brushSize = brushSize;
  avRef.current.viewMode = viewMode;
  avRef.current.toolMode = toolMode;

  useEffect(() => {
    try {
      localStorage.setItem(ARTVISION_FAV_KEY, JSON.stringify(favorites));
    } catch {
      /* ignore quota error */
    }
  }, [favorites]);

  const scrollArtVisionTo = useCallback((el) => {
    const sec = sectionRef.current;
    if (!sec || !el) return;
    const secRect = sec.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const targetTop = Math.max(0, sec.scrollTop + (elRect.top - secRect.top) - 96);
    sec.scrollTo({ top: targetTop, behavior: "smooth" });
  }, []);

  const syncFrameStyleToRoom = useCallback(() => {
    const maxStageH = Math.min(480, Math.max(260, Math.round(window.innerHeight * 0.52)));
    const rImg = avRef.current.roomImg;
    if (rImg && rImg.naturalWidth && rImg.naturalHeight) {
      const rw = rImg.naturalWidth;
      const rh = rImg.naturalHeight;
      const idealMaxW = Math.max(240, Math.round(maxStageH * (rw / rh)));
      setFrameSizeStyle({ aspectRatio: `${rw} / ${rh}`, maxWidth: `${idealMaxW}px` });
    } else {
      setFrameSizeStyle({
        aspectRatio: "16 / 10",
        maxWidth: `${Math.round(Math.min(720, maxStageH * 1.6))}px`
      });
    }
  }, []);

  const getArtworkGeometry = useCallback((cw, ch) => {
    const st = avRef.current;
    if (!st.artImg) return null;
    const baseWidth = Math.min(cw, ch) * 0.62;
    const aspect = (st.artImg.naturalHeight || 1) / (st.artImg.naturalWidth || 1);
    const drawW = baseWidth * st.scaleX;
    const drawH = baseWidth * aspect * st.scaleY;
    return {
      cx: st.x * cw,
      cy: st.y * ch,
      drawW,
      drawH,
      baseWidth,
      aspect
    };
  }, []);

  const renderCompositionToContext = useCallback(
    (ctx, cw, ch, showHandles) => {
      const st = avRef.current;
      ctx.clearRect(0, 0, cw, ch);

      if (st.roomImg) {
        const rw = st.roomImg.naturalWidth || cw;
        const rh = st.roomImg.naturalHeight || ch;
        const scaleContain = Math.min(cw / rw, ch / rh);
        const dw = rw * scaleContain;
        const dh = rh * scaleContain;
        const dx = (cw - dw) / 2;
        const dy = (ch - dh) / 2;
        ctx.fillStyle = "#efe5d2";
        ctx.fillRect(0, 0, cw, ch);
        ctx.drawImage(st.roomImg, dx, dy, dw, dh);
      } else {
        const grad = ctx.createLinearGradient(0, 0, 0, ch);
        grad.addColorStop(0, "#faf3e6");
        grad.addColorStop(1, "#ede1ca");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, cw, ch);
      }

      if (st.viewMode === "visualised" && st.artImg) {
        const geom = getArtworkGeometry(cw, ch);
        const maskCvs = maskCanvasRef.current;
        const maskedArtCvs = maskedArtCanvasRef.current;
        const maskedArtCtx = maskedArtCvs.getContext("2d");
        if (geom && maskedArtCtx) {
          maskedArtCtx.clearRect(0, 0, maskedArtCvs.width, maskedArtCvs.height);
          maskedArtCtx.globalCompositeOperation = "source-over";
          maskedArtCtx.drawImage(st.artImg, 0, 0, maskedArtCvs.width, maskedArtCvs.height);
          maskedArtCtx.globalCompositeOperation = "destination-in";
          maskedArtCtx.drawImage(maskCvs, 0, 0, maskedArtCvs.width, maskedArtCvs.height);
          maskedArtCtx.globalCompositeOperation = "source-over";

          ctx.save();
          ctx.translate(geom.cx, geom.cy);
          ctx.rotate((st.rotation * Math.PI) / 180);
          ctx.globalAlpha = st.opacity;
          ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
          ctx.shadowBlur = 18;
          ctx.shadowOffsetY = 8;
          ctx.drawImage(maskedArtCvs, -geom.drawW / 2, -geom.drawH / 2, geom.drawW, geom.drawH);

          if (showHandles) {
            ctx.shadowColor = "transparent";
            ctx.globalAlpha = 0.92;
            ctx.strokeStyle = "#C9A24A";
            ctx.lineWidth = 1.6;
            ctx.setLineDash([6, 4]);
            ctx.strokeRect(-geom.drawW / 2, -geom.drawH / 2, geom.drawW, geom.drawH);
            ctx.setLineDash([]);

            const corners = [
              [-geom.drawW / 2, -geom.drawH / 2],
              [geom.drawW / 2, -geom.drawH / 2],
              [geom.drawW / 2, geom.drawH / 2],
              [-geom.drawW / 2, geom.drawH / 2]
            ];
            corners.forEach(([hx, hy]) => {
              ctx.fillStyle = "#F5F3EE";
              ctx.strokeStyle = "#C9A24A";
              ctx.lineWidth = 2;
              ctx.fillRect(hx - 6, hy - 6, 12, 12);
              ctx.strokeRect(hx - 6, hy - 6, 12, 12);
            });

            ctx.beginPath();
            ctx.moveTo(0, -geom.drawH / 2);
            ctx.lineTo(0, -geom.drawH / 2 - 22);
            ctx.strokeStyle = "#C9A24A";
            ctx.lineWidth = 1.5;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(0, -geom.drawH / 2 - 24, 6.5, 0, Math.PI * 2);
            ctx.fillStyle = "#C9A24A";
            ctx.fill();
            ctx.strokeStyle = "#1a4434";
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    },
    [getArtworkGeometry]
  );

  const drawCanvas = useCallback(() => {
    const wrap = canvasWrapRef.current;
    const cvs = canvasRef.current;
    if (!wrap || !cvs) return;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;

    const rect = wrap.getBoundingClientRect();
    const cw = Math.max(220, Math.round(rect.width || wrap.clientWidth || 720));
    const ch = Math.max(180, Math.round(rect.height || wrap.clientHeight || 450));
    if (cvs.width !== cw || cvs.height !== ch) {
      cvs.width = cw;
      cvs.height = ch;
    }
    const st = avRef.current;
    renderCompositionToContext(ctx, cw, ch, st.viewMode === "visualised" && st.toolMode === "move");
  }, [renderCompositionToContext]);

  useEffect(() => {
    drawCanvas();
  }, [isActive, frameSizeStyle, scaleX, scaleY, rotation, opacity, viewMode, toolMode, hasRoomImg, hasArtImg, drawCanvas]);

  useEffect(() => {
    const wrap = canvasWrapRef.current;
    if (!wrap || typeof ResizeObserver !== "function") return undefined;
    const ro = new ResizeObserver(() => {
      if (!isActive) return;
      const rw = Math.round(wrap.clientWidth || 0);
      const rh = Math.round(wrap.clientHeight || 0);
      const cvs = canvasRef.current;
      if (cvs && rw && rh && (cvs.width !== rw || cvs.height !== rh)) {
        drawCanvas();
      }
    });
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [isActive, drawCanvas]);

  useEffect(() => {
    const onResize = () => {
      if (isActive) {
        syncFrameStyleToRoom();
        drawCanvas();
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [isActive, syncFrameStyleToRoom, drawCanvas]);

  const initArtMask = useCallback((img) => {
    const w = img.naturalWidth || 800;
    const h = img.naturalHeight || 800;
    const maxDim = 900;
    const ratio = Math.min(1, maxDim / Math.max(w, h));
    const mw = Math.max(100, Math.round(w * ratio));
    const mh = Math.max(100, Math.round(h * ratio));
    const maskCvs = maskCanvasRef.current;
    const maskedArtCvs = maskedArtCanvasRef.current;
    maskCvs.width = mw;
    maskCvs.height = mh;
    maskedArtCvs.width = mw;
    maskedArtCvs.height = mh;
    const mCtx = maskCvs.getContext("2d");
    mCtx.clearRect(0, 0, mw, mh);
    mCtx.fillStyle = "#ffffff";
    mCtx.fillRect(0, 0, mw, mh);
    avRef.current.maskHistory = [];
    setMaskHistoryCount(0);
  }, []);

  const pushMaskHistory = useCallback(() => {
    const maskCvs = maskCanvasRef.current;
    if (!maskCvs.width || !maskCvs.height) return;
    const mCtx = maskCvs.getContext("2d");
    if (avRef.current.maskHistory.length >= 15) avRef.current.maskHistory.shift();
    avRef.current.maskHistory.push(mCtx.getImageData(0, 0, maskCvs.width, maskCvs.height));
    setMaskHistoryCount(avRef.current.maskHistory.length);
  }, []);

  const selectArtworkIntoVisualiser = useCallback(
    (item, personal) => {
      setErrorMsg("");
      const img = new Image();
      img.onload = () => {
        avRef.current.artImg = img;
        setHasArtImg(true);
        setSelectedArtId(item.id);
        setSelectedArtTitle(item.title);
        setIsPersonalArt(Boolean(personal));
        initArtMask(img);
        setViewMode("visualised");
        avRef.current.viewMode = "visualised";
        drawCanvas();
        if (sectionRef.current) {
          sectionRef.current.scrollTo({ top: 0, behavior: "smooth" });
        }
      };
      img.onerror = () => {
        setErrorMsg("Unable to load artwork image.");
      };
      img.src = item.src;
    },
    [initArtMask, drawCanvas]
  );

  const pendingUrlRef = useRef(null);

  // Preview Before Upload helpers
  const closePreviewModal = useCallback((revoke = true) => {
    setPendingUpload((prev) => {
      const urlToRevoke = pendingUrlRef.current || prev?.url;
      if (revoke && urlToRevoke) {
        URL.revokeObjectURL(urlToRevoke);
        pendingUrlRef.current = null;
      }
      return null;
    });
  }, []);

  useEffect(() => {
    return () => {
      if (pendingUrlRef.current) {
        URL.revokeObjectURL(pendingUrlRef.current);
        pendingUrlRef.current = null;
      }
    };
  }, []);

  const validateAndOpenPreview = (file, targetType) => {
    if (!file) return;
    const mime = (file.type || "").toLowerCase();
    const extOk = !file.name || ARTVISION_ALLOWED_EXT.test(file.name);
    const mimeOk = mime ? ARTVISION_ALLOWED_TYPES.has(mime) : extOk;
    const setTargetError = (msg) => {
      setErrorMsg(msg);
      if (targetType === "personal") {
        setCollectionErrorMsg(msg);
      }
    };

    if (!mimeOk || !extOk) {
      setTargetError("Unsupported format. Please choose a JPG, JPEG, PNG, or WEBP image.");
      return;
    }
    if (file.size > ARTVISION_MAX_BYTES) {
      setTargetError("File size exceeds the 5 MB limit. Please choose a smaller image.");
      return;
    }
    setErrorMsg("");
    setCollectionErrorMsg("");
    if (pendingUrlRef.current) {
      URL.revokeObjectURL(pendingUrlRef.current);
    }
    const previewUrl = URL.createObjectURL(file);
    pendingUrlRef.current = previewUrl;
    setPendingUpload({
      file,
      targetType,
      url: previewUrl,
      name: file.name || "selected-image.jpg",
      sizeLabel: formatBytes(file.size)
    });
  };

  const handleConfirmPendingUpload = () => {
    if (!pendingUpload) return;
    const current = pendingUpload;

    if (current.targetType === "room") {
      const img = new Image();
      img.onload = () => {
        avRef.current.roomImg = img;
        avRef.current.roomLabel = current.name;
        setHasRoomImg(true);
        closePreviewModal(true);
        syncFrameStyleToRoom();
        drawCanvas();
      };
      img.onerror = () => {
        closePreviewModal(true);
        setErrorMsg("Could not read this image file. Please try another room photo.");
      };
      img.src = current.url;
    } else {
      const reader = new FileReader();
      reader.onload = async () => {
        const dataUrl = String(reader.result || "");
        const localId = `my-art-${Date.now()}`;
        const personalItem = {
          id: localId,
          title: current.name,
          category: "My Artwork",
          src: dataUrl,
          isPersonal: true
        };
        setPersonalUpload(personalItem);
        setMyArtworks((prev) => [personalItem, ...prev.slice(0, 19)]);
        setActiveFilter("My Artwork");
        setCollectionErrorMsg("");
        closePreviewModal(true);
        selectArtworkIntoVisualiser(personalItem, true);

        // Best-effort sync to Spring Boot MongoDB when running
        try {
          const saved = await saveMyArtwork({ title: current.name, image_data_url: dataUrl });
          if (saved?.id) {
            setMyArtworks((prev) =>
              prev.map((item) =>
                item.id === localId ? { ...item, dbId: saved.id, id: `my-art-${saved.id}` } : item
              )
            );
            setSelectedArtId((prevId) => (prevId === localId ? `my-art-${saved.id}` : prevId));
          }
        } catch {
          /* Offline / standalone mode falls back cleanly to localStorage */
        }
      };
      reader.onerror = () => {
        closePreviewModal(true);
        setErrorMsg("Could not read this artwork file. Please try another JPG, PNG, or WEBP image.");
        setCollectionErrorMsg("Could not read this artwork file. Please try another JPG, PNG, or WEBP image.");
      };
      reader.readAsDataURL(current.file);
    }
  };

  // Native Camera Modal helpers
  const stopCameraStream = useCallback(() => {
    if (avRef.current.cameraStream) {
      avRef.current.cameraStream.getTracks().forEach((t) => t.stop());
      avRef.current.cameraStream = null;
    }
    if (cameraVideoRef.current) {
      cameraVideoRef.current.srcObject = null;
    }
  }, []);

  const handleOpenCamera = async () => {
    setErrorMsg("");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (cameraFallbackRef.current) {
        cameraFallbackRef.current.value = "";
        cameraFallbackRef.current.click();
      }
      return;
    }
    setCameraOpen(true);
    setCameraStatus("Requesting camera access...");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      avRef.current.cameraStream = stream;
      if (cameraVideoRef.current) {
        cameraVideoRef.current.srcObject = stream;
      }
      setCameraStatus("Point your camera at the room space and tap Capture Photo.");
    } catch {
      setCameraStatus(
        "Camera permission denied or unavailable. Use 'Choose File Instead' to upload or capture via device picker."
      );
    }
  };

  const handleCapturePhoto = () => {
    const vid = cameraVideoRef.current;
    if (!avRef.current.cameraStream || !vid || !vid.videoWidth) {
      setCameraStatus("Camera feed not ready yet. You can also click 'Choose File Instead'.");
      return;
    }
    const snap = document.createElement("canvas");
    snap.width = vid.videoWidth;
    snap.height = vid.videoHeight;
    snap.getContext("2d").drawImage(vid, 0, 0);
    snap.toBlob(
      (blob) => {
        stopCameraStream();
        setCameraOpen(false);
        if (blob) {
          const capturedFile = new File([blob], "room-camera-capture.jpg", { type: "image/jpeg" });
          validateAndOpenPreview(capturedFile, "room");
        }
      },
      "image/jpeg",
      0.9
    );
  };

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      if (pendingUpload) closePreviewModal(true);
      if (cameraOpen) {
        stopCameraStream();
        setCameraOpen(false);
      }
      if (quoteModal.open) setQuoteModal((q) => ({ ...q, open: false }));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pendingUpload, cameraOpen, quoteModal.open, closePreviewModal, stopCameraStream]);

  // Require artwork check when clicking controls
  const requireArtworkSelected = () => {
    if (avRef.current.artImg) return true;
    setErrorMsg("Select an artwork below ('Try in My Room') or upload your own artwork first.");
    scrollArtVisionTo(collectionRef.current);
    return false;
  };

  const setUniformPercent = (pct) => {
    if (!requireArtworkSelected()) return;
    const clamped = Math.max(10, Math.min(350, pct));
    const s = clamped / 100;
    avRef.current.scaleX = s;
    avRef.current.scaleY = s;
    setScaleX(s);
    setScaleY(s);
    drawCanvas();
  };

  const setWidthPercent = (pct) => {
    if (!requireArtworkSelected()) return;
    const clamped = Math.max(10, Math.min(350, pct));
    const sx = clamped / 100;
    avRef.current.scaleX = sx;
    setScaleX(sx);
    if (lockAspect) {
      avRef.current.scaleY = sx;
      setScaleY(sx);
    }
    drawCanvas();
  };

  const setHeightPercent = (pct) => {
    if (!requireArtworkSelected()) return;
    const clamped = Math.max(10, Math.min(350, pct));
    const sy = clamped / 100;
    avRef.current.scaleY = sy;
    setScaleY(sy);
    if (lockAspect) {
      avRef.current.scaleX = sy;
      setScaleX(sy);
    }
    drawCanvas();
  };

  // Pointer interactions on canvas
  const hitTestArtworkHandle = (clientX, clientY) => {
    const cvs = canvasRef.current;
    if (!cvs) return { hit: "none" };
    const rect = cvs.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const geom = getArtworkGeometry(cvs.width, cvs.height);
    if (!geom) return { hit: "none" };

    const dx = px - geom.cx;
    const dy = py - geom.cy;
    const rad = (-avRef.current.rotation * Math.PI) / 180;
    const localX = dx * Math.cos(rad) - dy * Math.sin(rad);
    const localY = dx * Math.sin(rad) + dy * Math.cos(rad);

    if (Math.hypot(localX, localY - (-geom.drawH / 2 - 24)) <= 16) {
      return { hit: "rotate", px, py, geom };
    }
    const corners = [
      [-geom.drawW / 2, -geom.drawH / 2],
      [geom.drawW / 2, -geom.drawH / 2],
      [geom.drawW / 2, geom.drawH / 2],
      [-geom.drawW / 2, geom.drawH / 2]
    ];
    for (let i = 0; i < corners.length; i += 1) {
      if (Math.hypot(localX - corners[i][0], localY - corners[i][1]) <= 18) {
        return { hit: "resize", px, py, geom };
      }
    }
    if (Math.abs(localX) <= geom.drawW / 2 + 6 && Math.abs(localY) <= geom.drawH / 2 + 6) {
      return { hit: "move", px, py, geom };
    }
    return { hit: "none", px, py, geom };
  };

  const applyMaskBrush = (clientX, clientY) => {
    const st = avRef.current;
    const cvs = canvasRef.current;
    const maskCvs = maskCanvasRef.current;
    if (!st.artImg || !cvs) return;
    const rect = cvs.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const geom = getArtworkGeometry(cvs.width, cvs.height);
    if (!geom) return;

    const dx = px - geom.cx;
    const dy = py - geom.cy;
    const rad = (-st.rotation * Math.PI) / 180;
    const localX = dx * Math.cos(rad) - dy * Math.sin(rad);
    const localY = dx * Math.sin(rad) + dy * Math.cos(rad);
    const normX = (localX + geom.drawW / 2) / geom.drawW;
    const normY = (localY + geom.drawH / 2) / geom.drawH;

    const mx = normX * maskCvs.width;
    const my = normY * maskCvs.height;
    const radius = (st.brushSize / geom.drawW) * maskCvs.width * 0.5;

    const mCtx = maskCvs.getContext("2d");
    mCtx.save();
    mCtx.globalCompositeOperation = "destination-out";
    mCtx.beginPath();
    mCtx.arc(mx, my, Math.max(4, radius), 0, Math.PI * 2);
    mCtx.fill();
    mCtx.restore();
    drawCanvas();
  };

  const handleCanvasPointerDown = (event) => {
    const st = avRef.current;
    if (st.viewMode !== "visualised" || !st.artImg) return;
    st.dragging = true;
    event.currentTarget.setPointerCapture(event.pointerId);

    if (st.toolMode === "erase") {
      st.dragAction = "erase";
      pushMaskHistory();
      applyMaskBrush(event.clientX, event.clientY);
    } else {
      const rect = event.currentTarget.getBoundingClientRect();
      const hit = hitTestArtworkHandle(event.clientX, event.clientY);
      if (hit.hit === "resize") {
        st.dragAction = "resize";
        st.dragStartScaleX = st.scaleX;
        st.dragStartScaleY = st.scaleY;
        st.dragStartDist = Math.max(12, Math.hypot(hit.px - hit.geom.cx, hit.py - hit.geom.cy));
      } else if (hit.hit === "rotate") {
        st.dragAction = "rotate";
      } else {
        st.dragAction = "move";
        const normX = (event.clientX - rect.left) / rect.width;
        const normY = (event.clientY - rect.top) / rect.height;
        st.dragOffsetX = normX - st.x;
        st.dragOffsetY = normY - st.y;
      }
    }
  };

  const handleCanvasPointerMove = (event) => {
    const st = avRef.current;
    const cvs = canvasRef.current;
    if (!cvs) return;

    if (!st.dragging) {
      if (st.toolMode === "erase" || st.viewMode !== "visualised" || !st.artImg) {
        setCanvasCursor(st.toolMode === "erase" ? "crosshair" : "default");
        return;
      }
      const hoverHit = hitTestArtworkHandle(event.clientX, event.clientY).hit;
      setCanvasCursor(
        hoverHit === "resize" ? "nwse-resize" : hoverHit === "rotate" ? "crosshair" : hoverHit === "move" ? "grab" : "default"
      );
      return;
    }
    if (!st.artImg) return;

    const rect = cvs.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;

    if (st.dragAction === "erase") {
      applyMaskBrush(event.clientX, event.clientY);
    } else if (st.dragAction === "resize") {
      const cx = st.x * cvs.width;
      const cy = st.y * cvs.height;
      if (st.lockAspect) {
        const dist = Math.max(12, Math.hypot(px - cx, py - cy));
        const factor = dist / st.dragStartDist;
        const nextScale = Math.max(0.1, Math.min(3.5, st.dragStartScaleX * factor));
        st.scaleX = nextScale;
        st.scaleY = nextScale;
        setScaleX(nextScale);
        setScaleY(nextScale);
      } else {
        const baseW = Math.min(cvs.width, cvs.height) * 0.62;
        const aspect = (st.artImg.naturalHeight || 1) / (st.artImg.naturalWidth || 1);
        const dx = px - cx;
        const dy = py - cy;
        const rad = (-st.rotation * Math.PI) / 180;
        const lx = Math.abs(dx * Math.cos(rad) - dy * Math.sin(rad));
        const ly = Math.abs(dx * Math.sin(rad) + dy * Math.cos(rad));
        const nx = Math.max(0.1, Math.min(3.5, (lx * 2) / baseW));
        const ny = Math.max(0.1, Math.min(3.5, (ly * 2) / (baseW * aspect)));
        st.scaleX = nx;
        st.scaleY = ny;
        setScaleX(nx);
        setScaleY(ny);
      }
      drawCanvas();
    } else if (st.dragAction === "rotate") {
      const cx = st.x * cvs.width;
      const cy = st.y * cvs.height;
      let deg = Math.round((Math.atan2(px - cx, -(py - cy)) * 180) / Math.PI);
      if (deg > 180) deg -= 360;
      if (deg < -180) deg += 360;
      st.rotation = deg;
      setRotation(deg);
      drawCanvas();
    } else {
      st.x = Math.max(0.05, Math.min(0.95, px / rect.width - st.dragOffsetX));
      st.y = Math.max(0.05, Math.min(0.95, py / rect.height - st.dragOffsetY));
      drawCanvas();
    }
  };

  const handleCanvasPointerUp = (event) => {
    if (!avRef.current.dragging) return;
    avRef.current.dragging = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleCanvasWheel = (event) => {
    const st = avRef.current;
    if (st.viewMode !== "visualised" || !st.artImg) return;
    if (!event.ctrlKey && !event.shiftKey && !event.altKey) return;
    event.preventDefault();
    const factor = event.deltaY < 0 ? 1.07 : 0.93;
    const nx = Math.max(0.1, Math.min(3.5, st.scaleX * factor));
    const ny = Math.max(0.1, Math.min(3.5, st.scaleY * factor));
    st.scaleX = nx;
    st.scaleY = ny;
    setScaleX(nx);
    setScaleY(ny);
    drawCanvas();
  };

  const exportCleanComposition = (mimeType, maxWidth) => {
    const st = avRef.current;
    const srcW = st.roomImg ? st.roomImg.naturalWidth : 1280;
    const srcH = st.roomImg ? st.roomImg.naturalHeight : 800;
    const ratio = Math.min(1, maxWidth / Math.max(srcW, srcH));
    const outW = Math.round(srcW * ratio);
    const outH = Math.round(srcH * ratio);
    const off = document.createElement("canvas");
    off.width = outW;
    off.height = outH;
    const offCtx = off.getContext("2d");
    const prevMode = st.viewMode;
    st.viewMode = "visualised";
    renderCompositionToContext(offCtx, outW, outH, false);
    st.viewMode = prevMode;
    try {
      return { ok: true, dataUrl: off.toDataURL(mimeType, 0.92) };
    } catch (err) {
      return { ok: false, error: err };
    }
  };

  const [exportFormat, setExportFormat] = useState("image/png");

  const handleDownloadPreview = () => {
    if (!avRef.current.roomImg && !avRef.current.artImg) {
      setErrorMsg("Upload a room photo or select an artwork before downloading a preview.");
      return;
    }
    setErrorMsg("");
    const ext = exportFormat === "image/jpeg" ? "jpg" : "png";
    const result = exportCleanComposition(exportFormat, 1920);
    if (!result.ok) {
      setErrorMsg(
        "Browser security blocks exporting canvas images opened directly via file://. Open via a local or web server (http://) or use uploaded files."
      );
      return;
    }
    const link = document.createElement("a");
    link.download = `artem-clava-artvision-preview.${ext}`;
    link.href = result.dataUrl;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleOpenQuote = () => {
    const result = exportCleanComposition("image/jpeg", 900);
    let previewSrc = "";
    if (result.ok) previewSrc = result.dataUrl;
    else if (avRef.current.artImg?.src) previewSrc = avRef.current.artImg.src;
    else if (avRef.current.roomImg?.src) previewSrc = avRef.current.roomImg.src;

    const artSummary = selectedArtTitle
      ? isPersonalArt
        ? `Personal Upload: ${selectedArtTitle}`
        : selectedArtTitle
      : "No artwork currently placed (General Space Enquiry)";

    setQuoteModal({
      open: true,
      previewSrc,
      artSummary,
      notice: "",
      mailtoHref: ""
    });
  };

  const handleQuoteSubmit = async (e) => {
    e.preventDefault();
    const { name, email, phone, message } = quoteForm;
    const payload = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      topic: "ArtVision Quotation",
      selected_artwork: quoteModal.artSummary,
      message: message.trim()
    };

    setQuoteSubmitting(true);
    try {
      await submitQuote(payload);
      setQuoteModal((q) => ({
        ...q,
        notice: `Thank you, ${payload.name}. Your ArtVision quote enquiry has been recorded.`,
        mailtoHref: ""
      }));
      setQuoteForm({ name: "", email: "", phone: "", message: "" });
    } catch (error) {
      const mailBody = `Name: ${payload.name}\nEmail: ${payload.email}\nPhone: ${payload.phone}\nSelected Artwork(s): ${payload.selected_artwork}\nAdditional Requirements: ${payload.message}`;
      setQuoteModal((q) => ({
        ...q,
        notice: error instanceof Error
          ? `Unable to submit online: ${error.message}. You can still send an email draft.`
          : "Unable to submit online. You can still send an email draft.",
        mailtoHref: `mailto:artemclava0106@gmail.com?subject=${encodeURIComponent(
          "ArtVision Quotation Enquiry — " + payload.selected_artwork
        )}&body=${encodeURIComponent(mailBody)}`
      }));
    } finally {
      setQuoteSubmitting(false);
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(ARTVISION_MY_ART_KEY, JSON.stringify(myArtworks));
    } catch {
      /* ignore quota error */
    }
  }, [myArtworks]);

  useEffect(() => {
    let cancelled = false;
    fetchMyArtworks()
      .then((docs) => {
        if (cancelled || !Array.isArray(docs) || docs.length === 0) return;
        const remoteItems = docs
          .filter((doc) => doc && doc.id && doc.image_data_url)
          .map((doc) => ({
            id: `my-art-${doc.id}`,
            dbId: doc.id,
            title: doc.title || "Uploaded Artwork",
            category: "My Artwork",
            src: doc.image_data_url,
            isPersonal: true
          }));
        if (remoteItems.length > 0) {
          setMyArtworks((prev) => {
            const seenSrc = new Set(remoteItems.map((r) => r.src));
            const localOnly = prev.filter((item) => !seenSrc.has(item.src));
            return [...remoteItems, ...localOnly].slice(0, 20);
          });
        }
      })
      .catch(() => {
        /* MongoDB API offline in static mode */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRemoveMyArtwork = async (item) => {
    setMyArtworks((prev) => prev.filter((x) => x.id !== item.id));
    if (selectedArtId === item.id) {
      avRef.current.artImg = null;
      avRef.current.maskHistory = [];
      setHasArtImg(false);
      setSelectedArtId(null);
      setSelectedArtTitle("");
      setIsPersonalArt(false);
      setMaskHistoryCount(0);
      drawCanvas();
    }
    if (item.dbId) {
      try {
        await deleteMyArtwork(item.dbId);
      } catch {
        /* ignore offline errors */
      }
    }
  };

  const filteredItems = useMemo(() => {
    if (activeFilter === "My Artwork") {
      return myArtworks;
    }
    if (activeFilter === "Favourites") {
      return [...ARTVISION_COLLECTION, ...myArtworks].filter((item) => favorites.includes(item.id));
    }
    return ARTVISION_COLLECTION.filter((item) => {
      if (activeFilter === "All") return true;
      return item.category === activeFilter;
    });
  }, [activeFilter, favorites, myArtworks]);

  const sizePct = Math.round(scaleX * 100);
  const widthPct = Math.round(scaleX * 100);
  const heightPct = Math.round(scaleY * 100);
  const opacityPct = Math.round(opacity * 100);
  const showOverlayUI = hasArtImg && viewMode === "visualised";

  return (
    <>
      <section
        ref={sectionRef}
        className={`page-section section${isActive ? " is-active" : ""}`}
        id="artvision"
        aria-labelledby="artvision-title"
      >
        <div className="container av-shell">
          <div className="av-header-row" data-reveal>
            <div>
              <div className="section-label">03 / Interactive Artwork Visualiser</div>
              <h2 className="section-title" id="artvision-title" style={{ marginBottom: "2px" }}>
                ArtVision
              </h2>
              <p className="av-subtitle">“Bring your artistic imagination into your space.”</p>
              <p className="section-lead">
                Explore our collection, experiment with artwork in your own surroundings, and discover how art transforms
                your space.
              </p>
              <div className="av-step-guide">
                <span>
                  <strong>1.</strong> Add your room photo
                </span>
                <span>
                  <strong>2.</strong> Pick an artwork below
                </span>
                <span>
                  <strong>3.</strong> Drag, resize &amp; download preview
                </span>
              </div>
            </div>
            <button className="btn-gold" type="button" id="av-quote-btn" onClick={handleOpenQuote}>
              Request a Quote →
            </button>
          </div>

          <div className="av-workspace" id="av-workspace" data-reveal>
            <div className="av-stage-column">
              <div className="av-top-bar">
                <div className="av-upload-group">
                  <input
                    ref={roomInputRef}
                    type="file"
                    id="av-room-input"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    hidden
                    onChange={(e) => {
                      if (e.target.files?.[0]) validateAndOpenPreview(e.target.files[0], "room");
                    }}
                  />
                  <input
                    ref={cameraFallbackRef}
                    type="file"
                    id="av-room-camera-fallback"
                    accept="image/jpeg,image/png,image/webp,image/*"
                    capture="environment"
                    hidden
                    onChange={(e) => {
                      if (e.target.files?.[0]) validateAndOpenPreview(e.target.files[0], "room");
                    }}
                  />
                  <button
                    className="av-btn av-btn--primary"
                    type="button"
                    id="av-upload-room-btn"
                    onClick={() => {
                      if (roomInputRef.current) {
                        roomInputRef.current.value = "";
                        roomInputRef.current.click();
                      }
                    }}
                  >
                    Upload Room Photo
                  </button>
                  <button className="av-btn" type="button" id="av-camera-btn" onClick={handleOpenCamera}>
                    Use Camera
                  </button>
                </div>

                <div className="av-compare-group" role="group" aria-label="Room comparison mode">
                  <button
                    className={`av-btn${viewMode === "visualised" ? " active" : ""}`}
                    type="button"
                    data-av-view="visualised"
                    onClick={() => {
                      avRef.current.viewMode = "visualised";
                      setViewMode("visualised");
                    }}
                  >
                    Visualised Room
                  </button>
                  <button
                    className={`av-btn${viewMode === "original" ? " active" : ""}`}
                    type="button"
                    data-av-view="original"
                    onClick={() => {
                      avRef.current.viewMode = "original";
                      setViewMode("original");
                    }}
                  >
                    Original Room
                  </button>
                </div>

                <div className="av-export-group">
                  <select
                    className="av-select"
                    id="av-export-format"
                    aria-label="Export image format"
                    value={exportFormat}
                    onChange={(e) => setExportFormat(e.target.value)}
                  >
                    <option value="image/png">PNG</option>
                    <option value="image/jpeg">JPEG</option>
                  </select>
                  <button className="av-btn" type="button" id="av-download-btn" onClick={handleDownloadPreview}>
                    Download Preview
                  </button>
                </div>
              </div>

              <div className={`av-error-banner${errorMsg ? " show" : ""}`} id="av-error-banner" role="alert">
                <span id="av-error-text">{errorMsg}</span>
                <button
                  className="av-btn"
                  type="button"
                  id="av-error-dismiss"
                  style={{ padding: "4px 10px" }}
                  onClick={() => setErrorMsg("")}
                >
                  Dismiss
                </button>
              </div>

              <div
                ref={canvasWrapRef}
                className={`av-canvas-wrap${hasRoomImg ? " has-room-photo" : ""}`}
                id="av-canvas-wrap"
                style={frameSizeStyle}
              >
                <canvas
                  ref={canvasRef}
                  className={`av-canvas${toolMode === "erase" ? " is-eraser" : ""}`}
                  id="av-canvas"
                  style={{ cursor: canvasCursor }}
                  onPointerDown={handleCanvasPointerDown}
                  onPointerMove={handleCanvasPointerMove}
                  onPointerUp={handleCanvasPointerUp}
                  onPointerCancel={handleCanvasPointerUp}
                  onWheel={handleCanvasWheel}
                />
                <div className="av-canvas-hint" id="av-canvas-hint" style={{ display: showOverlayUI ? "block" : "none" }}>
                  {toolMode === "erase"
                    ? "Paint over foreground furniture or objects to reveal them in front"
                    : "Drag artwork to move · Drag gold corners or use − / + to resize"}
                </div>

                <div
                  className={`av-quick-zoom-pill${showOverlayUI ? " show" : ""}`}
                  id="av-quick-zoom-pill"
                  aria-label="Quick artwork zoom"
                >
                  <button
                    className="av-btn av-btn--step"
                    type="button"
                    id="av-pill-smaller"
                    aria-label="Decrease artwork size"
                    onClick={() => setUniformPercent(sizePct - 8)}
                  >
                    −
                  </button>
                  <span id="av-pill-size-val">{sizePct}%</span>
                  <button
                    className="av-btn av-btn--step"
                    type="button"
                    id="av-pill-larger"
                    aria-label="Increase artwork size"
                    onClick={() => setUniformPercent(sizePct + 8)}
                  >
                    +
                  </button>
                </div>

                <div className={`av-empty-overlay${hasRoomImg || hasArtImg ? " is-hidden" : ""}`} id="av-empty-overlay">
                  <strong>Start With a Photo of Your Room</strong>
                  <span>
                    Photos with furniture, shelves, sofas, or decor work great. You can resize, rotate, and mask around
                    objects in front.
                  </span>
                  <div className="av-empty-actions">
                    <button
                      className="av-btn av-btn--primary"
                      type="button"
                      id="av-empty-upload-btn"
                      onClick={() => {
                        if (roomInputRef.current) {
                          roomInputRef.current.value = "";
                          roomInputRef.current.click();
                        }
                      }}
                    >
                      Upload Room Photo
                    </button>
                    <button className="av-btn" type="button" id="av-empty-camera-btn" onClick={handleOpenCamera}>
                      Use Camera
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="av-toolbar-panel" aria-label="Artwork editing controls">
              <div className="av-controls-main">
                <div className="av-control-cell">
                  <label className="av-slider-label" htmlFor="av-main-size">
                    <span>Artwork Size</span>
                    <strong id="av-main-size-val">{sizePct}%</strong>
                  </label>
                  <div className="av-stepper-control">
                    <button
                      className="av-btn av-btn--step"
                      type="button"
                      id="av-size-dec"
                      aria-label="Decrease artwork size"
                      onClick={() => setUniformPercent(sizePct - 8)}
                    >
                      −
                    </button>
                    <input
                      id="av-main-size"
                      type="range"
                      min={10}
                      max={350}
                      value={sizePct}
                      onChange={(e) => setUniformPercent(Number(e.target.value))}
                    />
                    <button
                      className="av-btn av-btn--step"
                      type="button"
                      id="av-size-inc"
                      aria-label="Increase artwork size"
                      onClick={() => setUniformPercent(sizePct + 8)}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="av-control-cell">
                  <label className="av-slider-label" htmlFor="av-rotate">
                    <span>Rotate</span>
                    <strong id="av-rotate-val">{rotation}°</strong>
                  </label>
                  <div className="av-stepper-control">
                    <button
                      className="av-btn av-btn--step"
                      type="button"
                      id="av-rot-dec"
                      aria-label="Rotate left"
                      onClick={() => {
                        if (!requireArtworkSelected()) return;
                        setRotation((r) => Math.max(-180, r - 10));
                      }}
                    >
                      ↶
                    </button>
                    <input
                      id="av-rotate"
                      type="range"
                      min={-180}
                      max={180}
                      value={rotation}
                      onChange={(e) => {
                        if (!requireArtworkSelected()) return;
                        setRotation(Number(e.target.value));
                      }}
                    />
                    <button
                      className="av-btn av-btn--step"
                      type="button"
                      id="av-rot-inc"
                      aria-label="Rotate right"
                      onClick={() => {
                        if (!requireArtworkSelected()) return;
                        setRotation((r) => Math.min(180, r + 10));
                      }}
                    >
                      ↷
                    </button>
                  </div>
                </div>

                <div className="av-control-cell">
                  <label className="av-slider-label" htmlFor="av-opacity">
                    <span>Opacity</span>
                    <strong id="av-opacity-val">{opacityPct}%</strong>
                  </label>
                  <input
                    id="av-opacity"
                    type="range"
                    min={10}
                    max={100}
                    value={opacityPct}
                    onChange={(e) => {
                      if (!requireArtworkSelected()) return;
                      setOpacity(Number(e.target.value) / 100);
                    }}
                  />
                </div>

                <div className="av-actions-inline">
                  <button
                    className={`av-btn${toolMode === "move" ? " active" : ""}`}
                    type="button"
                    id="av-tool-move"
                    onClick={() => {
                      avRef.current.toolMode = "move";
                      setToolMode("move");
                    }}
                  >
                    Move / Resize
                  </button>
                  <button
                    className={`av-btn${toolMode === "erase" ? " active" : ""}`}
                    type="button"
                    id="av-tool-erase"
                    onClick={() => {
                      if (!requireArtworkSelected()) return;
                      avRef.current.toolMode = "erase";
                      setToolMode("erase");
                    }}
                  >
                    Eraser Mask
                  </button>
                </div>
              </div>

              <div className="av-sub-row">
                <div className="av-preset-row" aria-label="Quick artwork size presets">
                  {[
                    { pct: 30, label: "Small" },
                    { pct: 55, label: "Medium" },
                    { pct: 95, label: "Large" },
                    { pct: 150, label: "Full Wall" }
                  ].map((preset) => (
                    <button
                      key={preset.pct}
                      className={`av-preset-btn${lockAspect && Math.abs(sizePct - preset.pct) <= 4 ? " active" : ""}`}
                      type="button"
                      onClick={() => setUniformPercent(preset.pct)}
                    >
                      {preset.label}
                    </button>
                  ))}
                  <label className="av-lock-toggle" style={{ marginLeft: "8px" }}>
                    <input
                      type="checkbox"
                      id="av-free-stretch"
                      checked={!lockAspect}
                      onChange={(e) => {
                        const free = e.target.checked;
                        setLockAspect(!free);
                        if (!free) {
                          avRef.current.scaleY = avRef.current.scaleX;
                          setScaleY(avRef.current.scaleX);
                        }
                      }}
                    />
                    <span>Custom Width × Height</span>
                  </label>
                </div>

                <div className="av-actions-inline">
                  <button
                    className="av-btn"
                    type="button"
                    id="av-reset-pos"
                    onClick={() => {
                      if (!requireArtworkSelected()) return;
                      avRef.current.x = 0.5;
                      avRef.current.y = 0.46;
                      avRef.current.scaleX = 0.55;
                      avRef.current.scaleY = 0.55;
                      avRef.current.rotation = 0;
                      avRef.current.opacity = 1;
                      setScaleX(0.55);
                      setScaleY(0.55);
                      setRotation(0);
                      setOpacity(1);
                      drawCanvas();
                    }}
                  >
                    Reset
                  </button>
                  <button
                    className="av-btn"
                    type="button"
                    id="av-select-another"
                    onClick={() => scrollArtVisionTo(collectionRef.current)}
                  >
                    Choose Artwork
                  </button>
                  <button
                    className="av-btn"
                    type="button"
                    id="av-delete-art"
                    onClick={() => {
                      if (!requireArtworkSelected()) return;
                      avRef.current.artImg = null;
                      avRef.current.maskHistory = [];
                      setHasArtImg(false);
                      setSelectedArtId(null);
                      setSelectedArtTitle("");
                      setIsPersonalArt(false);
                      setMaskHistoryCount(0);
                      drawCanvas();
                    }}
                  >
                    Delete Artwork
                  </button>
                </div>
              </div>

              <div className={`av-conditional-row${!lockAspect ? " show" : ""}`} id="av-stretch-row">
                <div className="av-control-cell" style={{ flex: 1, minWidth: "180px" }}>
                  <label className="av-slider-label" htmlFor="av-scale-x">
                    <span>Width</span>
                    <strong id="av-scale-x-val">{widthPct}%</strong>
                  </label>
                  <div className="av-stepper-control">
                    <button
                      className="av-btn av-btn--step"
                      type="button"
                      id="av-width-dec"
                      aria-label="Decrease width"
                      onClick={() => setWidthPercent(widthPct - 8)}
                    >
                      −
                    </button>
                    <input
                      id="av-scale-x"
                      type="range"
                      min={10}
                      max={350}
                      value={widthPct}
                      onChange={(e) => setWidthPercent(Number(e.target.value))}
                    />
                    <button
                      className="av-btn av-btn--step"
                      type="button"
                      id="av-width-inc"
                      aria-label="Increase width"
                      onClick={() => setWidthPercent(widthPct + 8)}
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="av-control-cell" style={{ flex: 1, minWidth: "180px" }}>
                  <label className="av-slider-label" htmlFor="av-scale-y">
                    <span>Height</span>
                    <strong id="av-scale-y-val">{heightPct}%</strong>
                  </label>
                  <div className="av-stepper-control">
                    <button
                      className="av-btn av-btn--step"
                      type="button"
                      id="av-height-dec"
                      aria-label="Decrease height"
                      onClick={() => setHeightPercent(heightPct - 8)}
                    >
                      −
                    </button>
                    <input
                      id="av-scale-y"
                      type="range"
                      min={10}
                      max={350}
                      value={heightPct}
                      onChange={(e) => setHeightPercent(Number(e.target.value))}
                    />
                    <button
                      className="av-btn av-btn--step"
                      type="button"
                      id="av-height-inc"
                      aria-label="Increase height"
                      onClick={() => setHeightPercent(heightPct + 8)}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div className={`av-conditional-row${toolMode === "erase" ? " show" : ""}`} id="av-mask-row">
                <div className="av-control-cell" style={{ flex: 1, minWidth: "190px" }}>
                  <label className="av-slider-label" htmlFor="av-brush-size">
                    <span>Mask Brush Size</span>
                    <strong id="av-brush-val">{brushSize} px</strong>
                  </label>
                  <input
                    id="av-brush-size"
                    type="range"
                    min={8}
                    max={96}
                    value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                  />
                </div>
                <div className="av-actions-inline">
                  <button
                    className="av-btn"
                    type="button"
                    id="av-undo-mask"
                    disabled={maskHistoryCount === 0 || !hasArtImg}
                    onClick={() => {
                      if (!avRef.current.maskHistory.length) return;
                      const prev = avRef.current.maskHistory.pop();
                      maskCanvasRef.current.getContext("2d").putImageData(prev, 0, 0);
                      setMaskHistoryCount(avRef.current.maskHistory.length);
                      drawCanvas();
                    }}
                  >
                    Undo Erase
                  </button>
                  <button
                    className="av-btn"
                    type="button"
                    id="av-clear-mask"
                    disabled={maskHistoryCount === 0 || !hasArtImg}
                    onClick={() => {
                      if (!requireArtworkSelected()) return;
                      initArtMask(avRef.current.artImg);
                      drawCanvas();
                    }}
                  >
                    Restore Artwork
                  </button>
                </div>
              </div>

              <p className="av-disclaimer">
                Approximate visual preview only — real-world perspective, wall lighting, and depth may vary. Max upload:
                5 MB (JPG, JPEG, PNG, WEBP).
              </p>
            </div>
          </div>

          {/* Artwork Collection BELOW Workspace */}
          <div ref={collectionRef} className="av-collection" id="av-collection" data-reveal>
            <div className="av-collection-top">
              <div>
                <div className="section-label" style={{ marginBottom: "2px" }}>
                  Artem Clava Collection
                </div>
                <h3
                  style={{
                    margin: 0,
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: "26px",
                    fontWeight: 500,
                    color: "var(--av-white)"
                  }}
                >
                  Select an Artwork to Visualise
                </h3>
              </div>

              <div className="av-personal-bar">
                <input
                  ref={personalInputRef}
                  type="file"
                  id="av-personal-input"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  hidden
                  onChange={(e) => {
                    if (e.target.files?.[0]) validateAndOpenPreview(e.target.files[0], "personal");
                  }}
                />
                <div className={`av-personal-badge${personalUpload ? " show" : ""}`} id="av-personal-badge">
                  <img id="av-personal-thumb" src={personalUpload?.src || undefined} alt="Your uploaded artwork" />
                  <span id="av-personal-name">{personalUpload?.title || "Personal Artwork"}</span>
                  <button
                    className="av-btn"
                    type="button"
                    id="av-personal-use"
                    style={{ padding: "5px 9px", fontSize: "8.5px" }}
                    onClick={() => personalUpload && selectArtworkIntoVisualiser(personalUpload, true)}
                  >
                    Try
                  </button>
                </div>
                <button
                  className="av-btn av-btn--primary"
                  type="button"
                  id="av-upload-personal-btn"
                  onClick={() => {
                    setCollectionErrorMsg("");
                    if (personalInputRef.current) {
                      personalInputRef.current.value = "";
                      personalInputRef.current.click();
                    }
                  }}
                >
                  Upload Your Own Artwork
                </button>
              </div>
            </div>

            <div className={`av-error-banner${collectionErrorMsg ? " show" : ""}`} id="av-personal-error-banner" role="alert">
              <span>{collectionErrorMsg}</span>
              <button
                className="av-btn"
                type="button"
                style={{ padding: "4px 10px" }}
                onClick={() => setCollectionErrorMsg("")}
              >
                Dismiss
              </button>
            </div>

            <div className="av-filter-bar" id="av-filter-bar" role="tablist" aria-label="ArtVision collection filters">
              {ARTVISION_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  className={`av-filter-btn${activeFilter === cat ? " active" : ""}`}
                  type="button"
                  onClick={() => setActiveFilter(cat)}
                >
                  {cat === "Favourites" ? (
                    <>
                      Favourites (<span id="av-fav-count">{favorites.length}</span>)
                    </>
                  ) : cat === "My Artwork" ? (
                    <>
                      My Artwork (<span id="av-my-art-count">{myArtworks.length}</span>)
                    </>
                  ) : (
                    cat
                  )}
                </button>
              ))}
            </div>

            <div className="av-gallery-shell">
              <button
                className="av-btn av-scroll-arrow"
                type="button"
                id="av-gallery-left"
                aria-label="Scroll artworks left"
                onClick={() => galleryTrackRef.current?.scrollBy({ left: -280, behavior: "smooth" })}
              >
                ‹
              </button>
              <div className="av-gallery-track" id="av-gallery-track" ref={galleryTrackRef} role="list" aria-label="ArtVision artworks gallery">
                {filteredItems.length === 0 ? (
                  <div className="av-empty-fav">
                    {activeFilter === "My Artwork"
                      ? "No personal artworks uploaded yet. Click 'Upload Your Own Artwork' above to save and preview your own painting or design here."
                      : "No artworks saved in Favourites yet. Tap the heart icon on any piece below to save it here."}
                  </div>
                ) : (
                  filteredItems.map((item) => {
                    const isFav = favorites.includes(item.id);
                    const isSel = selectedArtId === item.id;
                    return (
                      <article
                        key={item.id}
                        className={`av-card${isSel ? " is-selected" : ""}`}
                        role="listitem"
                      >
                        <div className="av-card-thumb">
                          <img src={item.src} alt={item.title} />
                          <button
                            type="button"
                            className={`av-fav-btn${isFav ? " is-fav" : ""}`}
                            aria-label={isFav ? `Remove ${item.title} from favourites` : `Add ${item.title} to favourites`}
                            aria-pressed={isFav}
                            onClick={(e) => {
                              e.stopPropagation();
                              setFavorites((prev) =>
                                prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id]
                              );
                            }}
                          >
                            {isFav ? "♥" : "♡"}
                          </button>
                        </div>
                        <div className="av-card-body">
                          <div>
                            <div className="av-card-cat">{item.category}</div>
                            <h4 className="av-card-title">{item.title}</h4>
                          </div>
                          <div style={{ display: "flex", gap: "6px" }}>
                            <button
                              type="button"
                              className="av-btn av-btn--primary"
                              style={{ flex: 1 }}
                              onClick={() => selectArtworkIntoVisualiser(item, Boolean(item.isPersonal))}
                            >
                              Try in My Room
                            </button>
                            {item.isPersonal && (
                              <button
                                type="button"
                                className="av-btn"
                                style={{ padding: "8px 10px" }}
                                aria-label={`Remove ${item.title}`}
                                onClick={() => handleRemoveMyArtwork(item)}
                              >
                                ✕
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
              <button
                className="av-btn av-scroll-arrow"
                type="button"
                id="av-gallery-right"
                aria-label="Scroll artworks right"
                onClick={() => galleryTrackRef.current?.scrollBy({ left: 280, behavior: "smooth" })}
              >
                ›
              </button>
            </div>
          </div>
        </div>

        <Footer onNavigate={onNavigate} />
      </section>

      {/* Preview Before Upload Modal */}
      <div
        className={`av-modal${pendingUpload ? " open" : ""}`}
        id="av-preview-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="av-preview-title"
      >
        <div className="av-modal-card">
          <div className="av-modal-head">
            <h3 id="av-preview-title">Preview Before Upload</h3>
          </div>
          <div className="av-preview-frame">
            <img id="av-prev-img" src={pendingUpload?.url || undefined} alt="Selected upload preview" />
          </div>
          <div className="av-file-meta">
            <strong id="av-prev-name">{pendingUpload?.name || "file.jpg"}</strong>
            <span id="av-prev-size">{pendingUpload?.sizeLabel || "0 KB"}</span>
          </div>
          <div className="av-modal-actions">
            <button className="av-btn" type="button" id="av-prev-cancel" onClick={() => closePreviewModal(true)}>
              Cancel
            </button>
            <button
              className="av-btn"
              type="button"
              id="av-prev-change"
              onClick={() => {
                const target = pendingUpload?.targetType || "room";
                closePreviewModal(true);
                if (target === "personal" && personalInputRef.current) {
                  personalInputRef.current.value = "";
                  personalInputRef.current.click();
                } else if (roomInputRef.current) {
                  roomInputRef.current.value = "";
                  roomInputRef.current.click();
                }
              }}
            >
              Change Image
            </button>
            <button
              className="av-btn av-btn--primary"
              type="button"
              id="av-prev-confirm"
              onClick={handleConfirmPendingUpload}
            >
              OK — Confirm Upload
            </button>
          </div>
        </div>
      </div>

      {/* Camera Capture Modal */}
      <div
        className={`av-modal${cameraOpen ? " open" : ""}`}
        id="av-camera-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="av-camera-title"
      >
        <div className="av-modal-card">
          <div className="av-modal-head">
            <h3 id="av-camera-title">Capture Room Photo</h3>
          </div>
          <div className="av-preview-frame">
            <video ref={cameraVideoRef} id="av-camera-video" autoPlay playsInline muted />
          </div>
          <div id="av-camera-status" style={{ fontSize: "12px", color: "#929292" }}>
            {cameraStatus}
          </div>
          <div className="av-modal-actions">
            <button
              className="av-btn"
              type="button"
              id="av-camera-cancel"
              onClick={() => {
                stopCameraStream();
                setCameraOpen(false);
              }}
            >
              Cancel
            </button>
            <button
              className="av-btn"
              type="button"
              id="av-camera-device-btn"
              onClick={() => {
                stopCameraStream();
                setCameraOpen(false);
                if (cameraFallbackRef.current) {
                  cameraFallbackRef.current.value = "";
                  cameraFallbackRef.current.click();
                }
              }}
            >
              Choose File Instead
            </button>
            <button
              className="av-btn av-btn--primary"
              type="button"
              id="av-camera-capture"
              onClick={handleCapturePhoto}
            >
              Capture Photo
            </button>
          </div>
        </div>
      </div>

      {/* Request a Quote Modal (No Dimension Fields) */}
      <div
        className={`av-modal${quoteModal.open ? " open" : ""}`}
        id="av-quote-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="av-quote-title"
      >
        <div className="av-modal-card">
          <div className="av-modal-head">
            <h3 id="av-quote-title">Request a Quote</h3>
            <button
              className="av-btn"
              type="button"
              id="av-quote-close"
              onClick={() => setQuoteModal((q) => ({ ...q, open: false }))}
            >
              Close
            </button>
          </div>
          <div className="av-quote-summary">
            <img
              id="av-quote-preview-img"
              src={quoteModal.previewSrc || undefined}
              alt="Room visualisation preview"
              style={{ display: quoteModal.previewSrc ? "block" : "none" }}
            />
            <div>
              <div style={{ fontSize: "10px", letterSpacing: "0.22em", textTransform: "uppercase", color: "var(--av-gold)" }}>
                Selected Artwork(s)
              </div>
              <strong id="av-quote-art-name" style={{ fontSize: "14px", color: "var(--av-white)" }}>
                {quoteModal.artSummary || "No artwork currently selected"}
              </strong>
            </div>
          </div>

          <form id="av-quote-form" onSubmit={handleQuoteSubmit}>
            <div className="form-field">
              <label htmlFor="av-q-name">Name</label>
              <input
                id="av-q-name"
                type="text"
                required
                placeholder="Your full name"
                value={quoteForm.name}
                onChange={(e) => setQuoteForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="av-q-email">Email Address</label>
                <input
                  id="av-q-email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={quoteForm.email}
                  onChange={(e) => setQuoteForm((f) => ({ ...f, email: e.target.value }))}
                />
              </div>
              <div className="form-field">
                <label htmlFor="av-q-phone">Phone Number</label>
                <input
                  id="av-q-phone"
                  type="tel"
                  required
                  placeholder="+91 ..."
                  value={quoteForm.phone}
                  onChange={(e) => setQuoteForm((f) => ({ ...f, phone: e.target.value }))}
                />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="av-q-art">Selected Artwork(s)</label>
              <input id="av-q-art" type="text" readOnly value={quoteModal.artSummary} />
            </div>
            <div className="form-field">
              <label htmlFor="av-q-msg">Additional Requirements / Message</label>
              <textarea
                id="av-q-msg"
                rows={3}
                placeholder="Tell us about your space, mood, or placement ideas..."
                value={quoteForm.message}
                onChange={(e) => setQuoteForm((f) => ({ ...f, message: e.target.value }))}
              />
            </div>
            <div className={`av-quote-notice${quoteModal.notice ? " show" : ""}`} id="av-quote-notice" role="status">
              {quoteModal.notice}
            </div>
            <div className="av-modal-actions" style={{ marginTop: "12px" }}>
              <a
                className="av-btn"
                id="av-quote-mailto"
                href={quoteModal.mailtoHref || "mailto:artemclava0106@gmail.com"}
                style={{ display: quoteModal.mailtoHref ? "inline-flex" : "none" }}
              >
                Open Email Draft
              </a>
              <button className="av-btn av-btn--primary" type="submit" disabled={quoteSubmitting}>
                {quoteSubmitting ? "Submitting…" : "Submit Enquiry"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
