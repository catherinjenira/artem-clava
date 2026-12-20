package com.artemclava.studio.controller;

import com.artemclava.studio.service.ImageProcessingService;
import com.artemclava.studio.service.ImageProcessingService.ProcessedImageResult;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
public class ImageController {

    private final ImageProcessingService imageProcessingService;

    public ImageController(ImageProcessingService imageProcessingService) {
        this.imageProcessingService = imageProcessingService;
    }

    @PostMapping(
        value = {"/api/images/process-image", "/process-image"},
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<byte[]> processImage(@RequestParam(name = "image", required = false) MultipartFile image) {
        ProcessedImageResult result = imageProcessingService.processImage(image);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(result.contentType()));
        headers.setContentDisposition(ContentDisposition.inline().filename(result.filename()).build());
        return ResponseEntity.ok().headers(headers).body(result.bytes());
    }
}
