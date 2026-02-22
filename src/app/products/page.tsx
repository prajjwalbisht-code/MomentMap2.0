"use client";

import { useState } from "react";
import { useProducts } from "@/hooks/use-products";
import { Navbar } from "@/components/layout/Navbar";
import { ProductCard } from "@/components/product/ProductCard";
import { Input } from "@/components/ui/input";
import { Search, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function ProductsPage() {
    const [search, setSearch] = useState("");
    const { data: products, isLoading } = useProducts({ search });

    const categories = ["All", "Dresses", "Tops", "Shoes", "Accessories"];
    const [activeCategory, setActiveCategory] = useState("All");

    const filteredProducts = products?.filter(p =>
        activeCategory === "All" || p.category.toLowerCase() === activeCategory.toLowerCase()
    );

    return (
        <div className="min-h-screen bg-background">
            <Navbar />

            <main className="container mx-auto px-4 py-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
                    <div>
                        <h1 className="text-3xl font-display font-bold">Digital Wardrobe</h1>
                        <p className="text-muted-foreground">Manage your collection and wishlist.</p>
                    </div>

                    <div className="relative w-full md:w-80">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            placeholder="Search items..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-10 rounded-full bg-muted/50 border-transparent focus:bg-background transition-all"
                        />
                    </div>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-6 custom-scrollbar mb-6">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`
                px-6 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap
                ${activeCategory === cat
                                    ? "bg-foreground text-background shadow-lg"
                                    : "bg-background border border-border text-muted-foreground hover:border-foreground/50"}
              `}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {filteredProducts?.map((product, index) => (
                            <motion.div
                                key={product.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <ProductCard product={product} />
                            </motion.div>
                        ))}

                        {!filteredProducts?.length && (
                            <div className="col-span-full py-20 text-center">
                                <p className="text-muted-foreground text-lg">No items found.</p>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}
