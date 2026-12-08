"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Save,
  UserRound,
  Mail,
  Phone,
  Globe,
  VenusAndMars,
  Camera,
  Trash2,
  Loader2,
} from "lucide-react";
import {
  fetchProfileInfoAction,
  updateProfileInfoAction,
} from "@/app/actions/profile";
import { useSwal } from "@/context/SwalContext";
import { useAppTranslation } from "@/hook/useAppTranslation";
import { FALLBACK_EDIT_PROFILE } from "@/data/profile/editProfile.fallback";

const NS = "profileEdit";

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "";
const UPLOAD_PRESET =
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "toolify_preset";

async function uploadAvatarToCloudinary(file: File): Promise<string> {
  if (!CLOUD_NAME) {
    throw new Error("Cloudinary cloud name is missing.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);
  formData.append("folder", "toolify/avatars");

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  const data = await res.json();
  if (!res.ok || !data?.secure_url) {
    throw new Error(data?.error?.message || "Avatar upload failed.");
  }

  return data.secure_url as string;
}

export default function EditProfilePage() {
  const { text } = useAppTranslation(NS);
  const pageText = FALLBACK_EDIT_PROFILE.editProfilePage;

  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { showSuccess, showError } = useSwal();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [nationality, setNationality] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const res = await fetchProfileInfoAction();
      if (!active) return;

      const rawFullName =
        res.data.fullName && res.data.fullName !== "None"
          ? res.data.fullName.trim()
          : "";
      const nameParts = rawFullName ? rawFullName.split(/\s+/) : [];

      setFirstName(nameParts[0] || "");
      setLastName(nameParts.slice(1).join(" ") || "");
      setEmail(res.data.email !== "None" ? res.data.email : "");
      setPhone(res.data.phone !== "None" ? res.data.phone : "");
      setGender(res.data.gender !== "None" ? res.data.gender : "");
      setNationality(
        res.data.nationality !== "None" ? res.data.nationality : ""
      );
      setAvatarUrl(res.data.avatarUrl);
      setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showError(
        text("editProfilePage.alerts.invalidFileTitle", pageText.alerts.invalidFileTitle),
        text("editProfilePage.alerts.invalidFileText", pageText.alerts.invalidFileText)
      );
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      showError(
        text("editProfilePage.alerts.fileTooLargeTitle", pageText.alerts.fileTooLargeTitle),
        text("editProfilePage.alerts.fileTooLargeText", pageText.alerts.fileTooLargeText)
      );
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveAvatar = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setAvatarUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    setSaving(true);
    try {
      let finalAvatarUrl = avatarUrl;

      if (selectedFile) {
        finalAvatarUrl = await uploadAvatarToCloudinary(selectedFile);
      }

      const res = await updateProfileInfoAction({
        firstName,
        lastName,
        phone,
        gender,
        nationality,
        avatarUrl: finalAvatarUrl,
      });

      if (res.ok) {
        await showSuccess(
          text(
            "editProfilePage.alerts.saveSuccessTitle",
            pageText.alerts.saveSuccessTitle
          )
        );
        router.push("/profile/profile-info");
        router.refresh();
      } else {
        showError(
          text(
            "editProfilePage.alerts.saveFailedTitle",
            pageText.alerts.saveFailedTitle
          ),
          res.error ||
            text(
              "editProfilePage.alerts.saveFailedDefaultText",
              pageText.alerts.saveFailedDefaultText
            )
        );
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : text(
              "editProfilePage.alerts.unexpectedErrorText",
              pageText.alerts.unexpectedErrorText
            );
      showError(
        text("editProfilePage.alerts.errorTitle", pageText.alerts.errorTitle),
        message
      );
    } finally {
      setSaving(false);
    }
  };

  const currentAvatar = previewUrl || avatarUrl;
  const initialChar = (firstName || email || "U").charAt(0).toUpperCase();

  return (
    <div className="space-y-5">

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <h1 className="text-lg font-semibold text-slate-900 dark:text-white sm:text-xl">
            {text("editProfilePage.title", pageText.title)}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            {text("editProfilePage.subtitle", pageText.subtitle)}
          </p>
        </div>

        <Link
          href="/profile/profile-info"
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800 sm:self-center sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>
            {text("editProfilePage.backToInfoButton", pageText.backToInfoButton)}
          </span>
        </Link>
      </div>

  
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6"
      >

        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              {currentAvatar ? (
                <img
                  src={currentAvatar}
                  alt="Avatar"
                  className="h-18 w-18 sm:h-20 sm:w-20 rounded-2xl border border-slate-200 object-cover dark:border-slate-700"
                />
              ) : (
                <div className="flex h-18 w-18 sm:h-20 sm:w-20 items-center justify-center rounded-2xl bg-blue-600/10 text-2xl font-bold text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                  {initialChar}
                </div>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading || saving}
                title={text(
                  "editProfilePage.uploadAvatarTitle",
                  pageText.uploadAvatarTitle
                )}
                className="absolute -bottom-1.5 -right-1.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-blue-600 text-white shadow-md transition hover:bg-blue-700 disabled:opacity-50"
              >
                <Camera className="h-4 w-4" />
              </button>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                {text("editProfilePage.avatarTitle", pageText.avatarTitle)}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {text("editProfilePage.avatarHint", pageText.avatarHint)}
              </p>
              {selectedFile && (
                <p className="mt-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                  {selectedFile.name}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={loading || saving}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {text(
                "editProfilePage.chooseAvatarButton",
                pageText.chooseAvatarButton
              )}
            </button>

            {currentAvatar && (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                disabled={loading || saving}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>
                  {text(
                    "editProfilePage.removeAvatarButton",
                    pageText.removeAvatarButton
                  )}
                </span>
              </button>
            )}
          </div>
        </div>

     
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <UserRound className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span>
                {text(
                  "editProfilePage.fields.firstNameLabel",
                  pageText.fields.firstNameLabel
                )}
              </span>
            </label>
            <input
              type="text"
              disabled={loading || saving}
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder={text(
                "editProfilePage.fields.firstNamePlaceholder",
                pageText.fields.firstNamePlaceholder
              )}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/60 dark:text-white dark:focus:border-blue-500"
            />
          </div>

          
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <UserRound className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span>
                {text(
                  "editProfilePage.fields.lastNameLabel",
                  pageText.fields.lastNameLabel
                )}
              </span>
            </label>
            <input
              type="text"
              disabled={loading || saving}
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder={text(
                "editProfilePage.fields.lastNamePlaceholder",
                pageText.fields.lastNamePlaceholder
              )}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/60 dark:text-white dark:focus:border-blue-500"
            />
          </div>

         
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <Mail className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>
                {text(
                  "editProfilePage.fields.emailLabel",
                  pageText.fields.emailLabel
                )}
              </span>
            </label>
            <input
              type="email"
              disabled
              value={email}
              className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100/80 px-3.5 py-2.5 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
            />
          </div>

          
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <Phone className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>
                {text(
                  "editProfilePage.fields.phoneLabel",
                  pageText.fields.phoneLabel
                )}
              </span>
            </label>
            <input
              type="tel"
              disabled={loading || saving}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/[^\d+\s-]/g, ""))}
              placeholder={text(
                "editProfilePage.fields.phonePlaceholder",
                pageText.fields.phonePlaceholder
              )}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/60 dark:text-white dark:focus:border-blue-500"
            />
          </div>

          
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <VenusAndMars className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
              <span>
                {text(
                  "editProfilePage.fields.genderLabel",
                  pageText.fields.genderLabel
                )}
              </span>
            </label>
            <select
              disabled={loading || saving}
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/60 dark:text-white dark:focus:border-blue-500"
            >
              <option value="">
                {text(
                  "editProfilePage.fields.genderSelectPlaceholder",
                  pageText.fields.genderSelectPlaceholder
                )}
              </option>
              <option value="Male">
                {text(
                  "editProfilePage.fields.genderMale",
                  pageText.fields.genderMale
                )}
              </option>
              <option value="Female">
                {text(
                  "editProfilePage.fields.genderFemale",
                  pageText.fields.genderFemale
                )}
              </option>
              <option value="Other">
                {text(
                  "editProfilePage.fields.genderOther",
                  pageText.fields.genderOther
                )}
              </option>
            </select>
          </div>

         
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <Globe className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <span>
                {text(
                  "editProfilePage.fields.nationalityLabel",
                  pageText.fields.nationalityLabel
                )}
              </span>
            </label>
            <input
              type="text"
              disabled={loading || saving}
              value={nationality}
              onChange={(e) => setNationality(e.target.value)}
              placeholder={text(
                "editProfilePage.fields.nationalityPlaceholder",
                pageText.fields.nationalityPlaceholder
              )}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950/60 dark:text-white dark:focus:border-blue-500"
            />
          </div>
        </div>

      
        <div className="flex items-center justify-end gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-800">
          <Link
            href="/profile/profile-info"
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 sm:text-sm"
          >
            {text("editProfilePage.cancelButton", pageText.cancelButton)}
          </Link>

          <button
            type="submit"
            disabled={loading || saving}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-60 sm:text-sm"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>
                  {text("editProfilePage.savingButton", pageText.savingButton)}
                </span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>
                  {text(
                    "editProfilePage.saveChangesButton",
                    pageText.saveChangesButton
                  )}
                </span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}