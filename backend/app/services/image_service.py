import io
import math
import hashlib
import logging
import random
from typing import Tuple, List, Dict, Any
from PIL import Image, ImageFilter, ImageStat

logger = logging.getLogger(__name__)


class ImageService:
    """
    Image preprocessing and simulated CNN-based forgery detection.
    In production, replace _cnn_forgery_score() with a real model inference call
    (e.g., PyTorch / TensorFlow SavedModel).
    """

    SUSPICIOUS_DIMENSIONS = [(100, 100), (1, 1)]
    MIN_RESOLUTION = 50 * 50
    MAX_ASPECT_RATIO = 10.0

    def preprocess(self, image_bytes: bytes) -> Dict[str, Any]:
        """Preprocess image and extract metadata for analysis."""
        try:
            image = Image.open(io.BytesIO(image_bytes))
            metadata = {
                "format": image.format,
                "mode": image.mode,
                "width": image.width,
                "height": image.height,
                "resolution": image.width * image.height,
            }

            # Convert to RGB for uniform processing
            if image.mode != "RGB":
                image = image.convert("RGB")

            return {"image": image, "metadata": metadata, "error": None}
        except Exception as e:
            logger.error(f"Image preprocessing failed: {e}")
            return {"image": None, "metadata": {}, "error": str(e)}

    def detect_forgery(self, image_bytes: bytes) -> Tuple[float, List[str], Dict[str, Any]]:
        """
        Main forgery detection pipeline.
        Returns: (confidence_score, indicators, analysis_details)
        confidence_score: 0.0 (definitely forged) to 1.0 (definitely authentic)
        """
        result = self.preprocess(image_bytes)
        if result["error"] or result["image"] is None:
            return 0.0, ["Failed to process image"], {}

        image = result["image"]
        metadata = result["metadata"]
        indicators = []
        analysis = {}

        # 1. Structural checks
        structural_score, struct_indicators, struct_analysis = self._structural_analysis(image, metadata)
        indicators.extend(struct_indicators)
        analysis["structural"] = struct_analysis

        # 2. Statistical / noise analysis
        noise_score, noise_indicators, noise_analysis = self._noise_analysis(image)
        indicators.extend(noise_indicators)
        analysis["noise"] = noise_analysis

        # 3. Compression artifact analysis
        compression_score, comp_indicators, comp_analysis = self._compression_analysis(image_bytes)
        indicators.extend(comp_indicators)
        analysis["compression"] = comp_analysis

        # 4. Simulated CNN score
        cnn_score, cnn_indicators = self._cnn_forgery_score(image, image_bytes)
        indicators.extend(cnn_indicators)
        analysis["cnn_model"] = {"score": cnn_score}

        # Weighted combination
        combined = (
            structural_score * 0.20 +
            noise_score * 0.25 +
            compression_score * 0.20 +
            cnn_score * 0.35
        )
        confidence = round(min(max(combined, 0.0), 1.0), 4)

        return confidence, indicators, analysis

    def _structural_analysis(self, image: Image.Image, metadata: Dict) -> Tuple[float, List[str], Dict]:
        indicators = []
        score = 1.0
        analysis = {}

        w, h = image.width, image.height

        # Resolution check
        if w * h < self.MIN_RESOLUTION:
            indicators.append("Image resolution too low — suspicious for official document")
            score -= 0.30

        # Aspect ratio check
        aspect = max(w, h) / min(w, h) if min(w, h) > 0 else 99
        if aspect > self.MAX_ASPECT_RATIO:
            indicators.append("Unusual aspect ratio detected")
            score -= 0.20

        # Color mode check
        if image.mode == "P":  # Palette — often indicates heavy editing
            indicators.append("Palette color mode — possible heavy image editing")
            score -= 0.10

        analysis = {"width": w, "height": h, "aspect_ratio": round(aspect, 2), "score": round(score, 3)}
        return max(score, 0.0), indicators, analysis

    def _noise_analysis(self, image: Image.Image) -> Tuple[float, List[str], Dict]:
        indicators = []
        score = 1.0

        try:
            stat = ImageStat.Stat(image)
            stddev = stat.stddev
            mean = stat.mean

            # Very uniform image (low std dev) might be doctored
            avg_stddev = sum(stddev) / len(stddev)
            avg_mean = sum(mean) / len(mean)

            analysis = {
                "avg_stddev": round(avg_stddev, 2),
                "avg_mean": round(avg_mean, 2),
            }

            if avg_stddev < 5.0:
                indicators.append("Suspiciously uniform pixel distribution")
                score -= 0.25
            elif avg_stddev > 110.0:
                indicators.append("High noise level — possible manipulation artifact")
                score -= 0.15

            # Check for near-black or near-white images
            if avg_mean < 10 or avg_mean > 245:
                indicators.append("Extreme brightness level — possible overlay tampering")
                score -= 0.20

        except Exception as e:
            analysis = {"error": str(e)}

        return max(score, 0.0), indicators, analysis

    def _compression_analysis(self, image_bytes: bytes) -> Tuple[float, List[str], Dict]:
        indicators = []
        score = 1.0
        size_kb = len(image_bytes) / 1024

        analysis = {"file_size_kb": round(size_kb, 2)}

        # Suspiciously small files
        if size_kb < 5:
            indicators.append("File size too small for a genuine document image")
            score -= 0.30
        elif size_kb < 20:
            indicators.append("Low file size — possible heavy compression")
            score -= 0.10

        # Hash-based uniqueness (very large or very small hash entropy)
        file_hash = hashlib.md5(image_bytes).hexdigest()
        analysis["md5"] = file_hash

        return max(score, 0.0), indicators, analysis

    def _cnn_forgery_score(self, image: Image.Image, image_bytes: bytes) -> Tuple[float, List[str]]:
        """
        Simulated CNN forgery detection.
        Replace this method with actual model inference in production:
          model = torch.load("forgery_detector.pt")
          tensor = preprocess(image)
          score = model(tensor).sigmoid().item()
        """
        indicators = []

        # Use deterministic seed from image bytes hash for reproducible demo results
        seed = int(hashlib.md5(image_bytes[:512]).hexdigest()[:8], 16)
        rng = random.Random(seed)

        # Simulate: most images are authentic with some variance
        base_score = rng.gauss(0.78, 0.15)
        base_score = min(max(base_score, 0.10), 0.99)

        # Penalize small images (a rough heuristic proxy for tampered docs)
        if image.width * image.height < 100000:
            base_score *= 0.80
            indicators.append("CNN: Low-resolution input reduces authenticity confidence")

        if base_score < 0.50:
            indicators.append("CNN model flagged potential manipulation patterns")
        elif base_score < 0.65:
            indicators.append("CNN model detected minor anomalies in image structure")

        return round(base_score, 4), indicators


image_service = ImageService()
