"use client";

import { useState } from "react";
import { insertProductSchema } from "@shared/schema";
import { useCreateProduct } from "@/hooks/use-products";
import { useGenerateEvent } from "@/hooks/use-events";
import { Navbar } from "@/components/layout/Navbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Sparkles } from "lucide-react";

export default function AdminPage() {
    const { toast } = useToast();
    const createProduct = useCreateProduct();
    const generateEvent = useGenerateEvent();

    const [productForm, setProductForm] = useState({
        name: "",
        category: "",
        price: "",
        imageUrl: "",
        style: "",
        color: "",
    });

    const [eventDate, setEventDate] = useState("");

    const handleProductSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                ...productForm,
                price: parseInt(productForm.price) * 100, // cents
                description: `A beautiful ${productForm.color} ${productForm.style} item.`,
            };

            await createProduct.mutateAsync(payload as any);

            toast({
                title: "Product Created",
                description: "Added to inventory successfully.",
            });

            setProductForm({ name: "", category: "", price: "", imageUrl: "", style: "", color: "" });
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to create product. Check inputs.",
                variant: "destructive",
            });
        }
    };

    const handleGenerateEvent = async () => {
        if (!eventDate) return;
        try {
            await generateEvent.mutateAsync({ date: eventDate, context: "Admin manual trigger" });
            toast({
                title: "Event Generated",
                description: `AI created an event for ${eventDate}`,
            });
        } catch (error) {
            toast({ title: "Failed", variant: "destructive" });
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <Navbar />

            <main className="container mx-auto px-4 py-8">
                <h1 className="text-3xl font-display font-bold mb-8">Admin Dashboard</h1>

                <div className="grid md:grid-cols-2 gap-8">
                    {/* Add Product Section */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Add New Product</CardTitle>
                            <CardDescription>Manually add items to the wardrobe database.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleProductSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Name</Label>
                                        <Input
                                            id="name"
                                            value={productForm.name}
                                            onChange={e => setProductForm({ ...productForm, name: e.target.value })}
                                            placeholder="Silk Dress"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="category">Category</Label>
                                        <Input
                                            id="category"
                                            value={productForm.category}
                                            onChange={e => setProductForm({ ...productForm, category: e.target.value })}
                                            placeholder="Dresses"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="price">Price ($)</Label>
                                        <Input
                                            id="price"
                                            type="number"
                                            value={productForm.price}
                                            onChange={e => setProductForm({ ...productForm, price: e.target.value })}
                                            placeholder="120"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="color">Color</Label>
                                        <Input
                                            id="color"
                                            value={productForm.color}
                                            onChange={e => setProductForm({ ...productForm, color: e.target.value })}
                                            placeholder="Emerald"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="style">Style Tag</Label>
                                    <Input
                                        id="style"
                                        value={productForm.style}
                                        onChange={e => setProductForm({ ...productForm, style: e.target.value })}
                                        placeholder="Formal, Casual, Streetwear..."
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="imageUrl">Image URL</Label>
                                    <Input
                                        id="imageUrl"
                                        value={productForm.imageUrl}
                                        onChange={e => setProductForm({ ...productForm, imageUrl: e.target.value })}
                                        placeholder="https://images.unsplash.com/..."
                                        required
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Try: https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800
                                    </p>
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full"
                                    disabled={createProduct.isPending}
                                >
                                    {createProduct.isPending ? (
                                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                    ) : (
                                        <Plus className="w-4 h-4 mr-2" />
                                    )}
                                    Add Product
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    {/* AI Event Generator Trigger */}
                    <Card>
                        <CardHeader>
                            <CardTitle>AI Event Simulator</CardTitle>
                            <CardDescription>Force trigger AI event generation for a specific date.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="eventDate">Date</Label>
                                <Input
                                    id="eventDate"
                                    type="date"
                                    value={eventDate}
                                    onChange={e => setEventDate(e.target.value)}
                                />
                            </div>

                            <Button
                                onClick={handleGenerateEvent}
                                disabled={!eventDate || generateEvent.isPending}
                                className="w-full bg-accent hover:bg-accent/90"
                            >
                                {generateEvent.isPending ? (
                                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                ) : (
                                    <Sparkles className="w-4 h-4 mr-2" />
                                )}
                                Generate Event & Recommendations
                            </Button>

                            <div className="bg-muted p-4 rounded-lg text-sm text-muted-foreground mt-4">
                                <p><strong>How it works:</strong></p>
                                <ul className="list-disc pl-4 mt-2 space-y-1">
                                    <li>Creates a random event for the date (Party, Meeting, etc.)</li>
                                    <li>Analyzes the "vibe" and audience.</li>
                                    <li>Generates fashion keywords.</li>
                                    <li>Does NOT generate products (uses existing inventory).</li>
                                </ul>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}
