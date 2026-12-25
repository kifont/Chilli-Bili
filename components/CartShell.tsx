"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/cart";
import { FloatingCart } from "./CartButtons";
import { CartDrawer } from "./CartDrawer";

export function CartShell() {
  useEffect(() => {
    void useCart.persist.rehydrate();
  }, []);
  return (
    <>
      <FloatingCart />
      <CartDrawer />
    </>
  );
}
