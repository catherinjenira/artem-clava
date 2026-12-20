package com.artemclava.studio;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.mockito.Mockito.atLeastOnce;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.artemclava.studio.repository.CustomerRepository;
import com.artemclava.studio.repository.MyArtworkRepository;
import com.artemclava.studio.repository.QuoteRequestRepository;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
class ArtemClavaBackendTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private QuoteRequestRepository quoteRequestRepository;

    @Autowired
    private MyArtworkRepository myArtworkRepository;

    @MockitoBean
    private JavaMailSender javaMailSender;

    @Test
    void healthEndpointReturnsOk() throws Exception {
        mockMvc.perform(get("/api/health/"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status", is("ok")));

        mockMvc.perform(get("/health"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status", is("ok")));
    }

    @Test
    void artworksEndpointListsSeededPublishedWorks() throws Exception {
        mockMvc.perform(get("/api/artworks/"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.count", greaterThanOrEqualTo(6)))
            .andExpect(jsonPath("$.results[0].title").isString())
            .andExpect(jsonPath("$.results[0].image_url").isString());
    }

    @Test
    void quoteEndpointsPersistToH2DeduplicateCustomerAndNotifyMail() throws Exception {
        String contactPayload = """
            {
              "name": "Priya S.",
              "contact": "priya@example.com",
              "topic": "Wall Murals & Wall Art",
              "space_details": "Chennai · 14 ft × 10 ft",
              "message": "Looking for a botanical wall mural in our living room."
            }
            """;

        mockMvc.perform(post("/api/quotes/")
                .header("X-Forwarded-For", "10.0.0.1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(contactPayload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.id").isString())
            .andExpect(jsonPath("$.status", is("new")))
            .andExpect(jsonPath("$.email_sent", is(true)))
            .andExpect(jsonPath("$.recipient_email", is("artemclava0106@gmail.com")));

        String artVisionPayload = """
            {
              "name": "Priya S.",
              "email": "priya@example.com",
              "phone": "+91 9876543210",
              "topic": "ArtVision Quotation",
              "selected_artwork": "Crimson Crane & Sun Canvas",
              "message": "Tested in ArtVision over living room wall."
            }
            """;

        mockMvc.perform(post("/api/quotes/")
                .header("X-Forwarded-For", "10.0.0.1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(artVisionPayload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status", is("new")))
            .andExpect(jsonPath("$.email_sent", is(true)));

        Assertions.assertTrue(customerRepository.findFirstByEmailIgnoreCase("priya@example.com").isPresent());
        Assertions.assertTrue(quoteRequestRepository.count() >= 2);

        ArgumentCaptor<SimpleMailMessage> mailCaptor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(javaMailSender, atLeastOnce()).send(mailCaptor.capture());
        SimpleMailMessage sentMail = mailCaptor.getAllValues().get(0);
        Assertions.assertArrayEquals(new String[]{"artemclava0106@gmail.com"}, sentMail.getTo());
        Assertions.assertTrue(sentMail.getSubject().contains("Priya S."));
        Assertions.assertTrue(sentMail.getText().contains("botanical wall mural"));
    }

    @Test
    void quoteEndpointRejectsMissingContactInfo() throws Exception {
        String badPayload = """
            {
              "name": "Anonymous",
              "topic": "General Enquiry",
              "message": "Missing email and phone"
            }
            """;

        mockMvc.perform(post("/api/quotes/")
                .header("X-Forwarded-For", "10.0.0.2")
                .contentType(MediaType.APPLICATION_JSON)
                .content(badPayload))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.contact[0]").isString());
    }

    @Test
    void myArtworksCrudLifecyclePersistsInH2Database() throws Exception {
        myArtworkRepository.deleteAll();

        String createPayload = """
            {
              "title": "Personal Peacock Sketch",
              "image_data_url": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="
            }
            """;

        MvcResult result = mockMvc.perform(post("/api/my-artworks/")
                .contentType(MediaType.APPLICATION_JSON)
                .content(createPayload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.id").isString())
            .andExpect(jsonPath("$.title", is("Personal Peacock Sketch")))
            .andExpect(jsonPath("$.category", is("My Artwork")))
            .andReturn();

        mockMvc.perform(get("/api/my-artworks/"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(1)))
            .andExpect(jsonPath("$[0].title", is("Personal Peacock Sketch")));

        String createdId = myArtworkRepository.findAll().get(0).getId();

        mockMvc.perform(delete("/api/my-artworks/" + createdId))
            .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/my-artworks/"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(0)));

        mockMvc.perform(delete("/api/my-artworks/" + createdId))
            .andExpect(status().isNotFound());
    }

    @Test
    void imageProcessorResizesValidImageAndRejectsInvalidInput() throws Exception {
        BufferedImage img = new BufferedImage(320, 240, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = img.createGraphics();
        g.setColor(new Color(201, 162, 74));
        g.fillRect(0, 0, 320, 240);
        g.dispose();

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        ImageIO.write(img, "png", baos);

        MockMultipartFile validFile = new MockMultipartFile(
            "image",
            "room-wall.png",
            "image/png",
            baos.toByteArray()
        );

        mockMvc.perform(multipart("/api/images/process-image").file(validFile))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.IMAGE_PNG));

        MockMultipartFile invalidFile = new MockMultipartFile(
            "image",
            "notes.txt",
            "text/plain",
            "not an image".getBytes(StandardCharsets.UTF_8)
        );

        mockMvc.perform(multipart("/api/images/process-image").file(invalidFile))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").isString());
    }
}
