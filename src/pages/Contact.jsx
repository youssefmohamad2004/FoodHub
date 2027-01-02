import React, { useState, useRef } from "react";

import { Send, CheckCircle2 } from "lucide-react";

import PageHeader from "../components/common/PageHeader";

import { siteConfig } from "../data/siteConfig";
import { validEmail } from "../utils/validators";

import { useAuth } from "../context/AuthContext";

import { sendMessage } from "../services/messageService";
import { getApiError } from "../services/api";

export default function Contact() {
  const { user } = useAuth();

  // Initialize contact form
  const initialForm = {
    name: user?.name || "",
    email: user?.email || "",
    subject: "",
    message: "",
  };

  const [form, setForm] = useState(initialForm);

  const [sent, setSent] = useState(false);

  const [error, setError] = useState("");

  const [submitting, setSubmitting] =
    useState(false);

  const submitLock = useRef(false);

  // Update form fields
  function change(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  // Validate contact information
  function validateForm() {
    if (
      form.name.trim().length < 2 ||
      form.name.trim().length > 100
    ) {
      return "Please enter a valid full name (2–100 characters).";
    }

    if (
      !validEmail(form.email.trim()) ||
      form.email.trim().length > 150
    ) {
      return "Please enter a valid email address.";
    }

    if (
      !form.subject.trim() ||
      form.subject.trim().length > 150
    ) {
      return "Please enter a subject (maximum 150 characters).";
    }

    if (
      form.message.trim().length < 10 ||
      form.message.trim().length > 500
    ) {
      return "Your message must contain between 10 and 500 characters.";
    }

    return "";
  }

  // Send message to backend
  async function submit(e) {
    e.preventDefault();

    if (submitLock.current) {
      return;
    }

    setError("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    submitLock.current = true;
    setSubmitting(true);

    try {
      // Prepare message data
      const messageData = {
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      };

      // Send POST request
      const response = await sendMessage(messageData);

      if (!response.success) {
        setError(
          response.message ||
          "Unable to send your message."
        );

        return;
      }

      // Show confirmation after successful response
      setSent(true);

      // Reset form
      setForm({
        name: user?.name || "",
        email: user?.email || "",
        subject: "",
        message: "",
      });

    } catch (err) {
      setError(getApiError(err));

    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  }

  // Write another message
  function resetForm() {
    setForm({
      name: user?.name || "",
      email: user?.email || "",
      subject: "",
      message: "",
    });

    setSent(false);
    setError("");
  }

  return (
    <>
      <PageHeader
        title="Contact Us"
        subtitle="Have a question? We would love to hear from you."
      />

      <section className="container section pt-0 contact-grid">

        {/* Contact form */}

        <div className="form-card">

          <h3>Send a message</h3>

          <p className="text-muted">
            Fill in the form below. All fields are required.
          </p>

          {sent ? (

            /* Success confirmation */

            <div className="text-center py-4">

              <CheckCircle2
                size={65}
                color="#2e7d5b"
                className="mb-3"
              />

              <h4>Message Sent Successfully!</h4>

              <div
                className="alert alert-success mt-3"
                role="status"
              >
                Thank you for contacting FoodHub.
                Your message has been received.
              </div>

              <button
                type="button"
                className="btn btn-outline-primary"
                onClick={resetForm}
              >
                Write Another Message
              </button>

            </div>

          ) : (

            <form
              onSubmit={submit}
              noValidate
            >

              {/* Error message */}

              {error && (
                <div
                  role="alert"
                  className="alert alert-danger"
                >
                  {error}
                </div>
              )}

              <fieldset disabled={submitting}>

                {/* Full Name */}

                <label className="d-block mb-3">

                  Full Name *

                  <input
                    className="form-control"
                    required
                    type="text"
                    name="name"
                    maxLength={100}
                    value={form.name}
                    onChange={change}
                    placeholder="Enter your full name"
                    autoComplete="name"
                  />

                </label>

                {/* Email */}

                <label className="d-block mb-3">

                  Email *

                  <input
                    className="form-control"
                    required
                    type="email"
                    name="email"
                    maxLength={150}
                    value={form.email}
                    onChange={change}
                    placeholder="example@email.com"
                    autoComplete="email"
                  />

                </label>

                {/* Subject */}

                <label className="d-block mb-3">

                  Subject *

                  <input
                    className="form-control"
                    required
                    type="text"
                    name="subject"
                    maxLength={150}
                    value={form.subject}
                    onChange={change}
                    placeholder="What is your question?"
                    autoComplete="off"
                  />

                </label>

                {/* Message */}

                <label className="d-block mb-3">

                  Message *

                  <textarea
                    className="form-control"
                    required
                    rows={5}
                    name="message"
                    value={form.message}
                    onChange={change}
                    maxLength={500}
                    placeholder="Write your message here..."
                  />

                  <small className="text-muted">
                    {form.message.length}/500 characters
                    (minimum 10)
                  </small>

                </label>

                {/* Submit button */}

                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={submitting}
                >

                  {submitting ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        aria-hidden="true"
                      />

                      Sending Message...
                    </>
                  ) : (
                    <>
                      <Send size={17} />

                      {" "}Send Message
                    </>
                  )}

                </button>

              </fieldset>

            </form>

          )}

        </div>

        {/* Contact information */}

        <aside className="contact-info">

          <h3>Let's connect</h3>

          <p>
            We are always happy to help with questions
            about our menu and ordering experience.
          </p>

          <h5>Email</h5>

          <p>{siteConfig.email}</p>

          <h5>Phone</h5>

          <p>{siteConfig.phone}</p>

          <h5>Address</h5>

          <p>{siteConfig.address}</p>

          <h5>Availability</h5>

          <p>
            Explore our menu online anytime.
          </p>

          <div className="map-placeholder">
            Find us: Online ordering experience
          </div>

        </aside>

      </section>
    </>
  );
}