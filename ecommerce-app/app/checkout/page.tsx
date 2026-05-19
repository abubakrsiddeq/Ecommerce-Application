"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/context/cartStore";
import { useAuthStore } from "@/context/authStore";
import { ICartItem } from "@/types";
import axios from "axios";
import toast from "react-hot-toast";
import Image from "next/image";

interface ShippingForm {
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, fetchCart, clearCartState } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();
  const [isPlacing, setIsPlacing] = useState(false);
  const [step, setStep] = useState<"shipping" | "review">("shipping");

  const [form, setForm] = useState<ShippingForm>({
    fullName: user?.name || "",
    address: "",
    city: "",
    postalCode: "",
    country: "United States",
    phone: "",
  });
  const [errors, setErrors] = useState<Partial<ShippingForm>>({});

  useEffect(() => {
    if (isAuthenticated) fetchCart();
  }, [isAuthenticated, fetchCart]);

  useEffect(() => {
    if (user?.name) setForm((f) => ({ ...f, fullName: user.name }));
  }, [user]);

  const validate = () => {
    const newErrors: Partial<ShippingForm> = {};
    if (!form.fullName || form.fullName.length < 2) newErrors.fullName = "Full name is required";
    if (!form.address || form.address.length < 5) newErrors.address = "Address is required";
    if (!form.city || form.city.length < 2) newErrors.city = "City is required";
    if (!form.postalCode || form.postalCode.length < 3) newErrors.postalCode = "Postal code is required";
    if (!form.country) newErrors.country = "Country is required";
    if (!form.phone || form.phone.length < 7) newErrors.phone = "Phone number is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePlaceOrder = async () => {
    setIsPlacing(true);
    try {
      const { data } = await axios.post("/api/order/create", {
        shippingAddress: form,
      });
      clearCartState();
      toast.success("Order placed successfully!");
      router.push(`/orders?success=true&orderId=${data.data._id}`);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.error || "Failed to place order");
      } else {
        toast.error("Failed to place order");
      }
    } finally {
      setIsPlacing(false);
    }
  };

  const items = cart?.items || [];
  const subtotal = items.reduce((sum, item: ICartItem) => {
    const product = item.productId as { price: number };
    return sum + (product?.price || 0) * item.quantity;
  }, 0);
  const shipping = subtotal >= 50 ? 0 : 9.99;
  const total = subtotal + shipping;

  if (!isAuthenticated) {
    router.push("/login?redirect=/checkout");
    return null;
  }

  if (items.length === 0 && !isPlacing) {
    router.push("/cart");
    return null;
  }

  const formFields = [
    { id: "fullName", label: "Full Name", type: "text", placeholder: "John Doe", colSpan: "col-span-2" },
    { id: "address", label: "Street Address", type: "text", placeholder: "123 Main St", colSpan: "col-span-2" },
    { id: "city", label: "City", type: "text", placeholder: "New York", colSpan: "col-span-1" },
    { id: "postalCode", label: "Postal Code", type: "text", placeholder: "10001", colSpan: "col-span-1" },
    { id: "country", label: "Country", type: "text", placeholder: "United States", colSpan: "col-span-1" },
    { id: "phone", label: "Phone Number", type: "tel", placeholder: "+1 555 000 0000", colSpan: "col-span-1" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

      {/* Steps */}
      <div className="flex items-center mb-8">
        {["Shipping", "Review & Pay"].map((s, i) => (
          <div key={s} className="flex items-center">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold ${
              (i === 0 && step === "shipping") || (i === 1 && step === "review")
                ? "bg-indigo-600 text-white"
                : i === 0 && step === "review"
                ? "bg-green-500 text-white"
                : "bg-gray-200 text-gray-500"
            }`}>
              {i === 0 && step === "review" ? "✓" : i + 1}
            </div>
            <span className={`ml-2 text-sm font-medium ${
              (i === 0 && step === "shipping") || (i === 1 && step === "review")
                ? "text-indigo-600"
                : "text-gray-500"
            }`}>{s}</span>
            {i < 1 && <div className="w-16 h-0.5 bg-gray-200 mx-4" />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Form */}
        <div className="lg:col-span-2">
          {step === "shipping" ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-6">Shipping Address</h2>
              <div className="grid grid-cols-2 gap-4">
                {formFields.map((field) => (
                  <div key={field.id} className={field.colSpan}>
                    <label htmlFor={field.id} className="block text-sm font-medium text-gray-700 mb-1.5">
                      {field.label}
                    </label>
                    <input
                      id={field.id}
                      type={field.type}
                      value={form[field.id as keyof ShippingForm]}
                      onChange={(e) => setForm({ ...form, [field.id]: e.target.value })}
                      placeholder={field.placeholder}
                      className={`w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                        errors[field.id as keyof ShippingForm] ? "border-red-400 bg-red-50" : "border-gray-300"
                      }`}
                    />
                    {errors[field.id as keyof ShippingForm] && (
                      <p className="mt-1 text-xs text-red-600">{errors[field.id as keyof ShippingForm]}</p>
                    )}
                  </div>
                ))}
              </div>
              <button
                onClick={() => { if (validate()) setStep("review"); }}
                className="mt-6 w-full bg-indigo-600 text-white font-semibold py-4 rounded-xl hover:bg-indigo-700 transition-colors"
              >
                Continue to Review
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Shipping Summary */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-gray-900">Shipping Address</h2>
                  <button onClick={() => setStep("shipping")} className="text-sm text-indigo-600 hover:underline">
                    Edit
                  </button>
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                  <p className="font-medium text-gray-900">{form.fullName}</p>
                  <p>{form.address}</p>
                  <p>{form.city}, {form.postalCode}</p>
                  <p>{form.country}</p>
                  <p>{form.phone}</p>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Payment Method</h2>
                <div className="flex items-center gap-3 p-4 border-2 border-indigo-600 rounded-xl bg-indigo-50">
                  <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white text-lg">
                    💵
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Cash on Delivery</p>
                    <p className="text-xs text-gray-500">Pay when your order arrives</p>
                  </div>
                  <div className="ml-auto w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full" />
                  </div>
                </div>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={isPlacing}
                className="w-full bg-indigo-600 text-white font-semibold py-4 rounded-xl hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                {isPlacing ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  `Place Order · $${total.toFixed(2)}`
                )}
              </button>
            </div>
          )}
        </div>

        {/* Right: Order Summary */}
        <div>
          <div className="bg-white rounded-2xl border border-gray-100 p-6 sticky top-24">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              Order Summary ({items.length} items)
            </h2>
            <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
              {items.map((item: ICartItem) => {
                const product = item.productId as {
                  _id: string;
                  title: string;
                  price: number;
                  images: string[];
                };
                return (
                  <div key={product?._id} className="flex gap-3">
                    <div className="relative w-12 h-12 flex-shrink-0 rounded-lg overflow-hidden bg-gray-50">
                      <Image
                        src={product?.images?.[0] || "https://placehold.co/48x48/e2e8f0/94a3b8?text=P"}
                        alt={product?.title || ""}
                        fill
                        className="object-cover"
                        sizes="48px"
                      />
                      <span className="absolute -top-1 -right-1 bg-indigo-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-900 line-clamp-2">{product?.title}</p>
                      <p className="text-xs text-indigo-600 font-semibold mt-0.5">
                        ${((product?.price || 0) * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="border-t border-gray-100 pt-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Shipping</span>
                <span className={shipping === 0 ? "text-green-600" : ""}>
                  {shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-100">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
