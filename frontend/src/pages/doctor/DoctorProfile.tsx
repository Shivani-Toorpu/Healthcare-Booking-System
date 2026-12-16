import { useEffect, useState } from "react";

import { isAxiosError } from "axios";
import API, { message } from "../../api/axios";
import Navbar from "../../components/common/Navbar";
import {
  StethoscopeIcon,
  BriefcaseIcon,
  PhoneIcon,
  LocationIcon,
  DollarIcon,
  CheckIcon,
} from "../../components/common/Icons";

const FIELDS = [
  {
    name: "specialization",
    label: "Specialization",
    placeholder: "e.g. Cardiology",
    icon: StethoscopeIcon,
  },
  {
    name: "experience",
    label: "Experience (years)",
    placeholder: "e.g. 10",
    type: "number",
    icon: BriefcaseIcon,
  },
  {
    name: "fees",
    label: "Consultation Fees (₹)",
    placeholder: "e.g. 500",
    type: "number",
    icon: DollarIcon,
  },
  {
    name: "phone",
    label: "Phone Number",
    type: "tel",
    placeholder: "e.g. 9876543210",
    icon: PhoneIcon,
  },
  {
    name: "address",
    label: "Clinic Address",
    placeholder: "e.g. 123 Main St, Hyderabad",
    icon: LocationIcon,
  },
];

const DoctorProfile = () => {
  const [profile, setProfile] = useState<import("../../types").Doctor | null>(
    null,
  );
  const [formData, setFormData] = useState({
    specialization: "",
    experience: "",
    fees: "",
    phone: "",
    address: "",
  });
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await API.get("/doctors/my-profile");
        setProfile(data);
        setFormData({
          specialization: data.specialization || "",
          experience: data.experience ?? "",
          fees: data.fees ?? "",
          phone: data.phone || "",
          address: data.address || "",
        });
      } catch (err) {
        if (!isAxiosError(err) || err.response?.status !== 404)
          setError(message(err));
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrors({ ...errors, [e.target.name]: "" });
    setSuccess("");
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.currentTarget;
    setErrors({});
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const { data } = await API.request({
        method: profile ? "put" : "post",
        url: "/doctors/profile",
        data: formData,
      });
      setProfile(data);
      setSuccess(
        data.reviewRequired
          ? "Specialization updated. Your profile is awaiting admin approval."
          : "Profile saved successfully!",
      );
    } catch (err) {
      const fields = isAxiosError(err) && err.response?.data?.fields;
      const first = FIELDS.find(({ name }) => fields?.[name]);
      if (first) {
        setErrors(fields);
        form.querySelector<HTMLInputElement>("#field-" + first.name)?.focus();
      } else setError(message(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <Navbar />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "6rem 0",
          }}
        >
          <div
            className="spinner"
            style={{ width: 40, height: 40, borderWidth: 3 }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content-sm">
        <h1
          style={{
            fontSize: "1.75rem",
            fontWeight: 800,
            color: "var(--gray-900)",
            letterSpacing: "-0.02em",
            marginBottom: "0.4rem",
          }}
        >
          {profile ? "Update Profile" : "Set Up Your Profile"}
        </h1>
        <p style={{ color: "var(--gray-500)", marginBottom: "2rem" }}>
          {profile
            ? "Changing your specialization requires admin approval again. Your profile will be hidden from search and appointment access will pause until approval."
            : "Complete your profile to start accepting appointments."}
        </p>

        <div className="card">
          <div
            style={{
              height: 5,
              background:
                "linear-gradient(90deg, var(--primary), var(--accent))",
            }}
          />
          <div style={{ padding: "2rem" }}>
            <form
              noValidate
              onSubmit={handleSubmit}
              id="doctor-profile-form"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "1.25rem",
              }}
            >
              {FIELDS.map((field) => {
                const Icon = field.icon;
                return (
                  <div key={field.name} className="form-group">
                    <label
                      className="form-label"
                      htmlFor={`field-${field.name}`}
                    >
                      {field.label}
                    </label>
                    <div style={{ position: "relative" }}>
                      <div
                        style={{
                          position: "absolute",
                          left: "0.875rem",
                          top: "50%",
                          transform: "translateY(-50%)",
                          pointerEvents: "none",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        <Icon size={16} color="var(--gray-400)" />
                      </div>
                      <input
                        id={`field-${field.name}`}
                        type={field.type || "text"}
                        name={field.name}
                        value={formData[field.name as keyof typeof formData]}
                        onChange={handleChange}
                        placeholder={field.placeholder}
                        required
                        readOnly={saving}
                        step={field.name === "fees" ? "0.01" : undefined}
                        aria-invalid={!!errors[field.name]}
                        aria-describedby={
                          errors[field.name] ? "error-" + field.name : undefined
                        }
                        className="form-input"
                        style={{ paddingLeft: "2.75rem" }}
                      />
                    </div>
                    {errors[field.name] && (
                      <small
                        className="field-error"
                        role="alert"
                        id={"error-" + field.name}
                      >
                        {errors[field.name]}
                      </small>
                    )}
                  </div>
                );
              })}

              {error && (
                <div role="alert" className="alert alert-error">
                  {error}
                </div>
              )}
              {success && (
                <div
                  role="status"
                  className="alert alert-success"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <CheckIcon size={16} color="var(--success)" strokeWidth={3} />
                  {success}
                </div>
              )}

              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary"
                id="save-profile-btn"
                style={{ width: "100%", padding: "0.875rem", fontSize: "1rem" }}
              >
                {saving ? (
                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <span
                      className="spinner"
                      style={{ width: 18, height: 18, borderWidth: 2 }}
                    />
                    Saving...
                  </span>
                ) : profile ? (
                  "Update Profile"
                ) : (
                  "Save Profile"
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorProfile;
