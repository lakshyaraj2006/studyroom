import { useState } from "react";
import axiosInstance from "@/lib/api";
import { AxiosError } from "axios";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { Mail, Send, User, MessageSquare, Tag } from "lucide-react";

export default function ContactForm() {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        message: ""
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
            toast.error("Please fill in all required fields!");
            return;
        }

        setLoading(true);
        try {
            const response = await axiosInstance.post("/contacts", formData);
            if (response.data?.success) {
                toast.success(response.data.message || "Message sent successfully!");
                setFormData({
                    name: "",
                    email: "",
                    subject: "",
                    message: ""
                });
            } else {
                toast.error(response.data?.message || "Failed to send message.");
            }
        } catch (error) {
            if (error instanceof AxiosError) {
                toast.error(error.response?.data?.message || "Something went wrong.");
            } else {
                toast.error("An unexpected error occurred.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="glass-surface rounded-3xl p-2 md:p-6 transition-colors duration-300">
            <CardHeader className="space-y-1 pb-4">
                <CardTitle className="font-display text-2xl font-bold flex items-center gap-2.5">
                    <span className="p-2 rounded-xl bg-primary/10 text-primary">
                        <MessageSquare className="w-5 h-5" />
                    </span>
                    Send a Message
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                    Fill out the form below and our team will respond within 24 hours.
                </CardDescription>
            </CardHeader>

            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="name" className="text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                                <User size={12} /> Name <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                type="text"
                                id="name"
                                name="name"
                                placeholder="Your Name"
                                value={formData.name}
                                onChange={handleChange}
                                className="h-11 rounded-xl border-border/60 bg-background/70 focus-visible:ring-primary focus-visible:border-primary transition-all duration-200"
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="email" className="text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                                <Mail size={12} /> Email <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                type="email"
                                id="email"
                                name="email"
                                placeholder="your.email@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                className="h-11 rounded-xl border-border/60 bg-background/70 focus-visible:ring-primary focus-visible:border-primary transition-all duration-200"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="subject" className="text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                            <Tag size={12} /> Subject
                        </Label>
                        <Input
                            type="text"
                            id="subject"
                            name="subject"
                            placeholder="What is this inquiry about?"
                            value={formData.subject}
                            onChange={handleChange}
                            className="h-11 rounded-xl border-border/60 bg-background/70 focus-visible:ring-primary focus-visible:border-primary transition-all duration-200"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="message" className="text-xs font-mono font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                            <MessageSquare size={12} /> Message <span className="text-destructive">*</span>
                        </Label>
                        <Textarea
                            id="message"
                            name="message"
                            placeholder="Write your message here..."
                            value={formData.message}
                            onChange={handleChange}
                            rows={5}
                            className="rounded-xl border-border/60 bg-background/70 focus-visible:ring-primary focus-visible:border-primary transition-all duration-200 resize-none"
                            required
                        />
                    </div>

                    <Button
                        id="contact-submit-btn"
                        type="submit"
                        className="w-full h-11 flex items-center justify-center gap-2 cursor-pointer rounded-full bg-gradient-to-r from-primary to-violet-600 font-semibold shadow-md shadow-primary/20 hover:shadow-primary/35 active:scale-[0.99] transition-all duration-300 mt-2"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <Spinner /> Submitting...
                            </>
                        ) : (
                            <>
                                <Send size={16} /> Send Message
                            </>
                        )}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
