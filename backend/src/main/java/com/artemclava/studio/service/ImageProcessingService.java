package com.artemclava.studio.service;

import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Iterator;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ImageProcessingService {

    private final long maxBytes;
    private final int maxDimension;
    private final long maxPixels;

    public ImageProcessingService(
        @Value("${app.images.max-bytes:10485760}") long maxBytes,
        @Value("${app.images.max-dimension:2048}") int maxDimension,
        @Value("${app.images.max-pixels:36000000}") long maxPixels
    ) {
        this.maxBytes = maxBytes;
        this.maxDimension = maxDimension;
        this.maxPixels = maxPixels;
    }

    public static class PayloadTooLargeException extends RuntimeException {
        public PayloadTooLargeException(String message) {
            super(message);
        }
    }

    public static class InvalidImageException extends RuntimeException {
        public InvalidImageException(String message) {
            super(message);
        }
    }

    public record ProcessedImageResult(byte[] bytes, String filename, String contentType) {
    }

    public ProcessedImageResult processImage(MultipartFile file) {
        if (file == null || file.isEmpty() || file.getOriginalFilename() == null || file.getOriginalFilename().isBlank()) {
            throw new InvalidImageException("Choose an image file to process.");
        }
        if (file.getSize() > maxBytes) {
            throw new PayloadTooLargeException("Image must be 10 MB or smaller.");
        }

        byte[] sourceBytes;
        try {
            sourceBytes = file.getBytes();
        } catch (IOException ex) {
            throw new InvalidImageException("Unable to read uploaded file.");
        }
        if (sourceBytes.length > maxBytes) {
            throw new PayloadTooLargeException("Image must be 10 MB or smaller.");
        }

        try (ImageInputStream iis = ImageIO.createImageInputStream(new ByteArrayInputStream(sourceBytes))) {
            if (iis == null) {
                throw new InvalidImageException("The uploaded file is not a supported, valid image.");
            }
            Iterator<ImageReader> readers = ImageIO.getImageReaders(iis);
            if (!readers.hasNext()) {
                throw new InvalidImageException("The uploaded file is not a supported, valid image.");
            }
            ImageReader reader = readers.next();
            try {
                reader.setInput(iis, true, true);
                int width = reader.getWidth(0);
                int height = reader.getHeight(0);
                if (width <= 0 || height <= 0 || (long) width * (long) height > maxPixels) {
                    throw new InvalidImageException("The uploaded file is not a supported, valid image.");
                }
                BufferedImage decoded = reader.read(0);
                if (decoded == null) {
                    throw new InvalidImageException("The uploaded file is not a supported, valid image.");
                }

                BufferedImage scaled = resizeIfNeeded(decoded, maxDimension);
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                ImageIO.write(scaled, "png", out);
                String stem = stripExtension(sanitizeFilename(file.getOriginalFilename()));
                return new ProcessedImageResult(out.toByteArray(), stem + ".png", "image/png");
            } finally {
                reader.dispose();
            }
        } catch (InvalidImageException | PayloadTooLargeException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new InvalidImageException("The uploaded file is not a supported, valid image.");
        }
    }

    private static BufferedImage resizeIfNeeded(BufferedImage src, int maxDim) {
        int w = src.getWidth();
        int h = src.getHeight();
        double ratio = Math.min(1.0, (double) maxDim / Math.max(w, h));
        int targetW = Math.max(1, (int) Math.round(w * ratio));
        int targetH = Math.max(1, (int) Math.round(h * ratio));
        boolean hasAlpha = src.getColorModel() != null && src.getColorModel().hasAlpha();
        int imageType = hasAlpha ? BufferedImage.TYPE_INT_ARGB : BufferedImage.TYPE_INT_RGB;

        BufferedImage output = new BufferedImage(targetW, targetH, imageType);
        Graphics2D g2d = output.createGraphics();
        g2d.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
        g2d.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
        g2d.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g2d.drawImage(src, 0, 0, targetW, targetH, null);
        g2d.dispose();
        return output;
    }

    private static String sanitizeFilename(String original) {
        String name = original.replaceAll("[^A-Za-z0-9._-]", "_");
        return name.isBlank() ? "artwork" : name;
    }

    private static String stripExtension(String filename) {
        int idx = filename.lastIndexOf('.');
        String stem = idx > 0 ? filename.substring(0, idx) : filename;
        return stem.isBlank() ? "artwork" : stem;
    }
}
