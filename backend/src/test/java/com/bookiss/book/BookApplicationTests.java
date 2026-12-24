package com.bookiss.book;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class BookissApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	private final ObjectMapper objectMapper = new ObjectMapper();


	private static String sellerToken;
	private static String buyerToken;
	private static Long listedBookId;

	@Test
	@Order(1)
	void shouldRegisterSellerAndBuyerAndReturnJwt() throws Exception {
		// 1. Register Seller (Client)
		String sellerJson = """
            {
              "firstName": "Rahul",
              "lastName": "Sharma",
              "email": "rahul.seller@test.com",
              "password": "password123",
              "phone": "9876543210",
              "city": "Ghaziabad",
              "locality": "Indrapuram",
              "state": "Uttar Pradesh",
              "country": "India",
              "zip": "201001"
            }
        """;

		MvcResult sellerRes = mockMvc.perform(post("/api/auth/register")
						.contentType(MediaType.APPLICATION_JSON)
						.content(sellerJson))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.token").isNotEmpty())
				.andExpect(jsonPath("$.role").value("Client"))
				.andReturn();

		sellerToken = objectMapper.readTree(sellerRes.getResponse().getContentAsString()).get("token").asText();

		// 2. Register Buyer (Client)
		String buyerJson = """
            {
              "firstName": "Priya",
              "lastName": "Verma",
              "email": "priya.buyer@test.com",
              "password": "password123",
              "phone": "9123456780",
              "city": "Ghaziabad",
              "locality": "Indrapuram",
              "state": "Uttar Pradesh",
              "country": "India",
              "zip": "201002"
            }
        """;

		MvcResult buyerRes = mockMvc.perform(post("/api/auth/register")
						.contentType(MediaType.APPLICATION_JSON)
						.content(buyerJson))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.token").isNotEmpty())
				.andReturn();

		buyerToken = objectMapper.readTree(buyerRes.getResponse().getContentAsString()).get("token").asText();
	}

	@Test
	@Order(2)
	void shouldEnforceRoleBasedAccessControl() throws Exception {
		String bookJson = """
            {
              "title": "Clean Code",
              "author": "Robert C. Martin",
              "category": "Engineering",
              "price": 450
            }
        """;

		// Client trying to access Company-only endpoint must fail with 403 Forbidden
		mockMvc.perform(post("/api/books/company/add")
						.header("Authorization", "Bearer " + sellerToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content(bookJson))
				.andExpect(status().isForbidden());
	}

	@Test
	@Order(3)
	void shouldListSecondHandBookAndMaskSellerPhonePublicly() throws Exception {
		String bookJson = """
            {
              "title": "Effective Java",
              "author": "Joshua Bloch",
              "category": "Engineering",
              "description": "Like new condition",
              "price": 500,
             "imageUrls": [
				         "https://example.com/book1.jpg",
				         "https://example.com/book2.jpg",
				         "https://example.com/book3.jpg"
				       ]
            }
        """;

		MvcResult bookRes = mockMvc.perform(post("/api/books/client/sell")
						.header("Authorization", "Bearer " + sellerToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content(bookJson))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.city").value("Ghaziabad"))
				.andExpect(jsonPath("$.bookCondition").value("SECOND_HAND"))
				.andReturn();

		JsonNode node = objectMapper.readTree(bookRes.getResponse().getContentAsString());
		listedBookId = node.get("id").asLong();

		// Public search in Ghaziabad returns the book, with sellerPhone masked (null)
		mockMvc.perform(get("/api/books")
						.param("city", "Ghaziabad")
						.param("category", "Engineering"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.content", hasSize(1)))
				.andExpect(jsonPath("$.content[0].title").value("Effective Java"))
				.andExpect(jsonPath("$.content[0].sellerPhone").value(nullValue()));
	}

	@Test
	@Order(4)
	void shouldRevealSellerPhoneOnlyAfterInquiryAccepted() throws Exception {
		// 1. Buyer sends inquiry
		mockMvc.perform(post("/api/inquiries/" + listedBookId)
						.header("Authorization", "Bearer " + buyerToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"message\": \"Can I pick this up tomorrow?\"}"))
				.andExpect(status().isOk());

		// 2. While PENDING, buyer's sent inquiries still hide sellerPhone
		mockMvc.perform(get("/api/inquiries/sent")
						.header("Authorization", "Bearer " + buyerToken))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[0].status").value("PENDING"))
				.andExpect(jsonPath("$[0].sellerPhone").value(nullValue()));

		// 3. Seller fetches received inquiry ID and accepts it
		MvcResult receivedRes = mockMvc.perform(get("/api/inquiries/received")
						.header("Authorization", "Bearer " + sellerToken))
				.andExpect(status().isOk())
				.andReturn();

		Long inquiryId = objectMapper.readTree(receivedRes.getResponse().getContentAsString())
				.get(0).get("id").asLong();

		mockMvc.perform(patch("/api/inquiries/" + inquiryId + "/status")
						.header("Authorization", "Bearer " + sellerToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"status\": \"ACCEPTED\"}"))
				.andExpect(status().isOk());

		// 4. Now buyer sees sellerPhone unlocked
		mockMvc.perform(get("/api/inquiries/sent")
						.header("Authorization", "Bearer " + buyerToken))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[0].status").value("ACCEPTED"))
				.andExpect(jsonPath("$[0].sellerPhone").value("9876543210"));
	}
}
