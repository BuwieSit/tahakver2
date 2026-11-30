import { useState } from "react";
import { Send, Mail, User, MessageSquare } from "lucide-react";
import { supabase } from "../supaBaseClient";

export default function ContactForm() {
    const [status, setStatus] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus("sending");
        setErrorMessage("");

        const form = e.currentTarget;
        const formValues = new FormData(form);
        const nameValue = String(formValues.get("name") || "").trim();
        const emailValue = String(formValues.get("email") || "").trim();
        const messageValue = String(formValues.get("message") || "").trim();

        try {
            const { error: insertError } = await supabase.from('contact_messages').insert({
                name: nameValue,
                email: emailValue,
                message: messageValue,
            });

            if (insertError) {
                console.error("Failed to send contact message", insertError);
                setErrorMessage("Unable to send your message. Please try again or reach out via email directly.");
                setStatus("");
                return;
            }

            setStatus("sent");
            form.reset();
        } catch (error) {
            console.error("Failed to send contact message", error);
            setErrorMessage("Unable to send your message. Please try again or reach out via email directly.");
            setStatus("");
        }
    };

    return (
        <section className="py-12 md:py-20 px-6 md:px-10 max-w-4xl mx-auto w-full">
            <div className="bg-white p-6 md:p-12 rounded-[2rem] shadow-xl border border-border">
                <div className="text-center mb-8 md:mb-10">
                    <h3 className="text-2xl md:text-4xl font-primary-title text-accent mb-4">Have other inquiries?</h3>
                    <p className="text-sm md:text-base text-primary-text-color opacity-70">We're here to help. Reach out to us with any questions.</p>
                </div>
                
                {status === "sent" ? (
                    <div className="text-center p-8 bg-emerald-50 text-emerald-700 font-bold rounded-2xl">
                        Message sent successfully! We'll be in touch soon.
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {errorMessage && (
                            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                                {errorMessage}
                            </div>
                        )}
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="relative">
                                <User className="absolute left-4 top-4 text-gray-400" size={20} />
                                <input required name="name" type="text" placeholder="Your Name" className="w-full p-4 pl-12 rounded-2xl bg-background border border-border outline-none focus:border-primary transition" />
                            </div>
                            <div className="relative">
                                <Mail className="absolute left-4 top-4 text-gray-400" size={20} />
                                <input required name="email" type="email" placeholder="Your Email" className="w-full p-4 pl-12 rounded-2xl bg-background border border-border outline-none focus:border-primary transition" />
                            </div>
                        </div>
                        <div className="relative">
                            <MessageSquare className="absolute left-4 top-4 text-gray-400" size={20} />
                            <textarea required name="message" placeholder="How can we help?" rows="4" className="w-full p-4 pl-12 rounded-2xl bg-background border border-border outline-none focus:border-primary transition"></textarea>
                        </div>
                        <button type="submit" disabled={status === "sending"} className="w-full p-4 bg-accent text-white rounded-2xl font-bold hover:bg-black transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                            {status === "sending" ? "Sending..." : <><Send size={18} /> Send Message</>}
                        </button>
                    </form>
                )}
            </div>
        </section>
    );
}
