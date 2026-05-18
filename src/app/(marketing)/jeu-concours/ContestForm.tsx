"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";

// Re-use the schema from the backend or define it here for client
const formSchema = z.object({
  firstName: z.string().min(2, "Le prénom doit contenir au moins 2 caractères.").max(50, "Le prénom est trop long."),
  lastName: z.string().min(2, "Le nom doit contenir au moins 2 caractères.").max(50, "Le nom est trop long."),
  email: z.string().email("Veuillez fournir une adresse email valide.").max(100, "L'email est trop long."),
  instagram: z.string().max(30, "Le compte Instagram est trop long.").optional().transform(val => val ? val.replace('@', '') : ''),
  favoriteHero: z.string().max(200, "La réponse est trop longue.").optional(),
  campaign: z.string(),
  source: z.string(),
  rulesAccepted: z.boolean().refine(val => val === true, {
    message: "Vous devez accepter le règlement du jeu-concours.",
  }),
  privacyAccepted: z.boolean().refine(val => val === true, {
    message: "Vous devez accepter la politique de confidentialité.",
  }),
  newsletterAccepted: z.boolean().optional().default(false),
  website: z.string().max(0).optional().or(z.literal('')), // Honeypot
});

type FormData = z.infer<typeof formSchema>;

interface ContestFormProps {
  campaignKey: string;
}

export default function ContestForm({ campaignKey }: ContestFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      campaign: campaignKey,
      source: "jeu-concours",
      firstName: "",
      lastName: "",
      email: "",
      instagram: "",
      favoriteHero: "",
      website: "", // Empty by default
      rulesAccepted: false,
      privacyAccepted: false,
      newsletterAccepted: false,
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    
    try {
      const response = await fetch('/api/contest-entry/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Une erreur est survenue.");
      }

      setIsSuccess(true);
      toast.success(result.message || "Inscription réussie !");
    } catch (error: any) {
      toast.error(error.message || "Une erreur est survenue lors de l'inscription.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="bg-[#1a281f]/5 p-8 text-center" style={{ borderRadius: "10px" }}>
        <h3 className="text-2xl font-bold text-[#1a281f] mb-4 font-['Quicksand']">Merci pour votre participation !</h3>
        <p className="text-on-surface-variant font-['Spline_Sans']">
          Votre inscription au jeu concours a bien été prise en compte. Surveillez votre boîte mail (et vos spams) !
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* Honeypot field - hidden from screen readers and visual flow */}
      <div className="absolute opacity-0 -z-50 h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="website">Ne pas remplir ce champ si vous êtes humain</label>
        <input type="text" id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <input type="hidden" {...register("campaign")} />
      <input type="hidden" {...register("source")} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-2">
          <label className="block font-['Quicksand'] font-semibold text-xs text-[#1a281f] uppercase tracking-widest" htmlFor="firstName">
            Prénom *
          </label>
          <input 
            className="w-full border border-[#1a281f]/20 focus:border-accent-primary focus:ring-0 px-4 py-4 font-['Spline_Sans'] text-[#1a281f] bg-[var(--color-naaya-cream)] outline-none transition-colors" 
            style={{ borderRadius: "10px" }}
            id="firstName" 
            placeholder="Votre prénom" 
            type="text"
            {...register("firstName")}
          />
          {errors.firstName && <p className="text-red-500 text-sm">{errors.firstName.message}</p>}
        </div>
        
        <div className="space-y-2">
          <label className="block font-['Quicksand'] font-semibold text-xs text-[#1a281f] uppercase tracking-widest" htmlFor="lastName">
            Nom *
          </label>
          <input 
            className="w-full border border-[#1a281f]/20 focus:border-accent-primary focus:ring-0 px-4 py-4 font-['Spline_Sans'] text-[#1a281f] bg-[var(--color-naaya-cream)] outline-none transition-colors" 
            style={{ borderRadius: "10px" }}
            id="lastName" 
            placeholder="Votre nom" 
            type="text"
            {...register("lastName")}
          />
          {errors.lastName && <p className="text-red-500 text-sm">{errors.lastName.message}</p>}
        </div>
      </div>
      
      <div className="space-y-2">
        <label className="block font-['Quicksand'] font-semibold text-xs text-[#1a281f] uppercase tracking-widest" htmlFor="email">
          Email *
        </label>
        <input 
          className="w-full border border-[#1a281f]/20 focus:border-accent-primary focus:ring-0 px-4 py-4 font-['Spline_Sans'] text-[#1a281f] bg-[var(--color-naaya-cream)] outline-none transition-colors" 
          style={{ borderRadius: "10px" }}
          id="email" 
          placeholder="votre@email.com" 
          type="email"
          {...register("email")}
        />
        {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
      </div>
      
      <div className="space-y-2">
        <label className="block font-['Quicksand'] font-semibold text-xs text-[#1a281f] uppercase tracking-widest" htmlFor="instagram">
          Instagram
        </label>
        <input 
          className="w-full border border-[#1a281f]/20 focus:border-accent-primary focus:ring-0 px-4 py-4 font-['Spline_Sans'] text-[#1a281f] bg-[var(--color-naaya-cream)] outline-none transition-colors" 
          style={{ borderRadius: "10px" }}
          id="instagram" 
          placeholder="@votrecompte" 
          type="text"
          {...register("instagram")}
        />
        {errors.instagram && <p className="text-red-500 text-sm">{errors.instagram.message}</p>}
      </div>
      
      <div className="space-y-2 pt-4">
        <label className="block font-['Quicksand'] font-semibold text-xs text-[#1a281f] uppercase tracking-widest" htmlFor="favoriteHero">
          Quel est ton héros de conte préféré ?
        </label>
        <textarea 
          className="w-full border border-[#1a281f]/20 focus:border-accent-primary focus:ring-0 px-4 py-4 font-['Spline_Sans'] text-[#1a281f] bg-[var(--color-naaya-cream)] outline-none transition-colors resize-none" 
          style={{ borderRadius: "10px" }}
          id="favoriteHero" 
          placeholder="Nom de ton héros ou de ton héroïne" 
          rows={3}
          {...register("favoriteHero")}
        ></textarea>
        {errors.favoriteHero && <p className="text-red-500 text-sm">{errors.favoriteHero.message}</p>}
      </div>
      
      <div className="space-y-4 pt-4 border-t border-[#1a281f]/10">
        {/* Case 1 : Règlement - obligatoire */}
        <label htmlFor="rulesAccepted" className="flex items-start gap-3 py-3 cursor-pointer">
          <input
            type="checkbox"
            id="rulesAccepted"
            className="mt-0.5 h-6 w-6 shrink-0 rounded border-[#1a281f]/20 text-[var(--color-naaya-terracotta)] focus:ring-[var(--color-naaya-terracotta)] bg-[var(--color-naaya-cream)] cursor-pointer"
            {...register("rulesAccepted")}
          />
          <span className="font-['Spline_Sans'] text-sm text-[#1a281f] leading-snug">
            J’ai lu et j’accepte le règlement du jeu-concours{" "}
            <span className="text-[var(--color-naaya-terracotta)]">*</span>
          </span>
        </label>
        {errors.rulesAccepted && <p className="text-red-500 text-xs pl-9 -mt-1">{errors.rulesAccepted.message}</p>}

        {/* Case 2 : RGPD - obligatoire */}
        <label htmlFor="privacyAccepted" className="flex items-start gap-3 py-3 cursor-pointer">
          <input
            type="checkbox"
            id="privacyAccepted"
            className="mt-0.5 h-6 w-6 shrink-0 rounded border-[#1a281f]/20 text-[var(--color-naaya-terracotta)] focus:ring-[var(--color-naaya-terracotta)] bg-[var(--color-naaya-cream)] cursor-pointer"
            {...register("privacyAccepted")}
          />
          <span className="font-['Spline_Sans'] text-sm text-[#1a281f] leading-snug">
            J’ai lu les informations relatives à la protection de mes données personnelles{" "}
            <span className="text-[var(--color-naaya-terracotta)]">*</span>
          </span>
        </label>
        {errors.privacyAccepted && <p className="text-red-500 text-xs pl-9 -mt-1">{errors.privacyAccepted.message}</p>}

        {/* Case 3 : Newsletter - facultatif, non pré-cochée */}
        <label htmlFor="newsletterAccepted" className="flex items-start gap-3 py-3 cursor-pointer">
          <input
            type="checkbox"
            id="newsletterAccepted"
            className="mt-0.5 h-6 w-6 shrink-0 rounded border-[#1a281f]/20 text-[var(--color-naaya-terracotta)] focus:ring-[var(--color-naaya-terracotta)] bg-[var(--color-naaya-cream)] cursor-pointer"
            {...register("newsletterAccepted")}
          />
          <span className="font-['Spline_Sans'] text-sm text-[#1a281f] leading-snug">
            Je souhaite m&apos;inscrire à la newsletter de naaya pour recevoir les actualités et offres{" "}
            <span className="text-[#1a281f] text-xs">(facultatif)</span>
          </span>
        </label>
      </div>

      <div className="pt-4">
        <button 
          className="w-full block bg-[#1a281f] text-white py-6 px-10 font-['Quicksand'] font-bold text-base hover:bg-accent-primary transition-colors duration-300 uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed" 
          style={{ borderRadius: "10px" }}
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Inscription en cours..." : "S'inscrire"}
        </button>
      </div>
    </form>
  );
}
