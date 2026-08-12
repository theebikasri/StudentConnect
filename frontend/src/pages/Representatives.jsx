import { useState, useEffect } from "react";
import { FiPhone, FiMail, FiUserCheck, FiUsers } from "react-icons/fi";
import Layout from "../components/layout/Layout";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Loader from "../components/ui/Loader";
import EmptyState from "../components/ui/EmptyState";
import { representativesAPI } from "../services/api";
import toast from "react-hot-toast";
import styles from "./Representatives.module.css";

const roleLabels = {
  mess_rep: { label: "Mess Representative", variant: "warning" },
  cleanliness_rep: { label: "Cleanliness Representative", variant: "success" },
  discipline_rep: { label: "Discipline Representative", variant: "danger" },
  secretary: { label: "Secretary", variant: "primary" },
  joint_secretary: { label: "Joint Secretary", variant: "info" },
};

const Representatives = () => {
  const [representatives, setRepresentatives] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRepresentatives();
  }, []);

  const fetchRepresentatives = async () => {
    try {
      setLoading(true);
      const res = await representativesAPI.getRepresentatives();
      if (res.data.success) {
        setRepresentatives(res.data.data || []);
      }
    } catch (error) {
      console.error("Error fetching representatives:", error);
      toast.error("Failed to load representatives directory");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <Loader fullScreen />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <h1>Student Representatives Directory</h1>
            <p>Connect with your elected domain representatives and secretaries</p>
          </div>
        </header>

        {representatives.length === 0 ? (
          <EmptyState
            icon={FiUsers}
            title="No Representatives Listed"
            description="Student representative roles have not been assigned yet by the administration."
          />
        ) : (
          <div className={styles.grid}>
            {representatives.map((rep) => {
              const roleMeta = roleLabels[rep.role] || {
                label: rep.role,
                variant: "default",
              };

              return (
                <Card key={rep.id} className={styles.repCard} hover>
                  <div className={styles.cardHeader}>
                    <div className={styles.avatar}>
                      {rep.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className={styles.repMeta}>
                      <h3>{rep.name}</h3>
                      <Badge variant={roleMeta.variant}>
                        {roleMeta.label}
                      </Badge>
                    </div>
                  </div>

                  <div className={styles.cardDetails}>
                    <div className={styles.detailRow}>
                      <FiPhone className={styles.icon} />
                      <span>{rep.phone_number || "Not provided"}</span>
                    </div>

                    {rep.email && (
                      <div className={styles.detailRow}>
                        <FiMail className={styles.icon} />
                        <a href={`mailto:${rep.email}`} className={styles.emailLink}>
                          {rep.email}
                        </a>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Representatives;
