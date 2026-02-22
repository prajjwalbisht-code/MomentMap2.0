"use client";

import { Product } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ProductCardProps {
    product: Product;
    className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
    return (
        <Card className={cn("group overflow-hidden border-border/50 hover:border-primary/50 transition-all duration-300", className)}>
            <div className="aspect-[3/4] overflow-hidden bg-muted relative">
                <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute top-2 right-2 flex flex-col gap-1">
                    {product.season?.map((s) => (
                        <Badge key={s} variant="secondary" className="capitalize text-[10px] bg-background/80 backdrop-blur-sm">
                            {s}
                        </Badge>
                    ))}
                </div>
            </div>
            <CardContent className="p-4">
                <div className="flex justify-between items-start mb-1">
                    <h3 className="font-semibold text-sm line-clamp-1">{product.name}</h3>
                    <span className="font-display font-bold text-xs">
                        ${(product.price / 100).toFixed(2)}
                    </span>
                </div>
                <p className="text-xs text-muted-foreground mb-2">{product.category}</p>
                <div className="flex flex-wrap gap-1">
                    {product.occasion?.slice(0, 2).map((occ) => (
                        <Badge key={occ} variant="outline" className="text-[9px] uppercase tracking-wider">
                            {occ}
                        </Badge>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
