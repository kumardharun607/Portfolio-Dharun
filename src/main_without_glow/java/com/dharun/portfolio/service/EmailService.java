package com.dharun.portfolio.service;

import com.dharun.portfolio.model.ContactMessage;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.io.UnsupportedEncodingException;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendContactEmail(ContactMessage contactMessage) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            // true indicates multipart message for HTML
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom("dharunkumar.codes@gmail.com", "Portfolio Website");
            helper.setTo("dharunkumar.codes@gmail.com");
            
            // 1. FIX REPLY BUTTON: This tells Gmail exactly who to reply to
            helper.setReplyTo(contactMessage.getEmail(), contactMessage.getName());
            
            // 2. INCLUDE NAME IN SUBJECT
            helper.setSubject("New Contact Request from: " + contactMessage.getName());
            
            // 3. ANIMATED HTML TEMPLATE
            String htmlMsg = 
                "<div style=\"font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f4f7f6; border-radius: 10px; animation: fadeIn 1s ease-in-out;\">" +
                "  <style> @keyframes fadeIn { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } } </style>" +
                "  <div style=\"background-color: #ffffff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); border-top: 4px solid #6b46c1;\">" +
                "    <h2 style=\"color: #333333; margin-bottom: 20px; font-size: 24px;\">New Message Received</h2>" +
                "    <p style=\"font-size: 16px; color: #555555; margin-bottom: 10px;\"><strong>Name:</strong> " + contactMessage.getName() + "</p>" +
                "    <p style=\"font-size: 16px; color: #555555; margin-bottom: 10px;\"><strong>Email:</strong> <a href=\"mailto:" + contactMessage.getEmail() + "\" style=\"color: #6b46c1;\">" + contactMessage.getEmail() + "</a></p>" +
                "    <hr style=\"border: none; border-top: 1px solid #eeeeee; margin: 20px 0;\">" +
                "    <h3 style=\"color: #333333; margin-bottom: 10px; font-size: 18px;\">Message:</h3>" +
                "    <p style=\"font-size: 15px; color: #444444; line-height: 1.6; background-color: #f9fafb; padding: 15px; border-radius: 6px; border-left: 3px solid #6b46c1;\">" + 
                        contactMessage.getMessage().replace("\n", "<br>") + 
                "    </p>" +
                "    <div style=\"margin-top: 30px; text-align: center;\">" +
                "      <a href=\"mailto:" + contactMessage.getEmail() + "\" style=\"background-color: #6b46c1; color: white; padding: 12px 25px; text-decoration: none; border-radius: 50px; font-weight: bold; display: inline-block;\">Reply Directly to " + contactMessage.getName() + "</a>" +
                "    </div>" +
                "  </div>" +
                "  <p style=\"text-align: center; color: #888888; font-size: 12px; margin-top: 20px;\">Sent from your Portfolio Contact Form</p>" +
                "</div>";

            helper.setText(htmlMsg, true); // true flags the text as HTML

            mailSender.send(message);
            
        } catch (MessagingException | UnsupportedEncodingException e) {
            throw new RuntimeException("Failed to send HTML email", e);
        }
    }
}