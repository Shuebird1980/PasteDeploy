import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Database, Shield, TrendingUp, Users } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="h-6 w-6 text-primary" />
            <span className="text-lg font-semibold">DataShare</span>
          </div>
          <Button asChild data-testid="button-login">
            <a href="/api/login">Sign In</a>
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold tracking-tight mb-4" data-testid="text-hero-title">
            Enterprise Data Sharing Platform
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8" data-testid="text-hero-description">
            Manage datasets, track sharing agreements, monitor revenue recovery, and streamline data governance with a single, unified dashboard.
          </p>
          <Button size="lg" asChild data-testid="button-get-started">
            <a href="/api/login">Get Started</a>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card className="border border-card-border" data-testid="card-feature-datasets">
            <CardContent className="p-6">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Database className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Dataset Management</h3>
              <p className="text-sm text-muted-foreground">
                Centralize and organize all your data assets in one secure location.
              </p>
            </CardContent>
          </Card>

          <Card className="border border-card-border" data-testid="card-feature-sharing">
            <CardContent className="p-6">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Sharing Agreements</h3>
              <p className="text-sm text-muted-foreground">
                Track who accesses your data and manage sharing permissions easily.
              </p>
            </CardContent>
          </Card>

          <Card className="border border-card-border" data-testid="card-feature-revenue">
            <CardContent className="p-6">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Revenue Tracking</h3>
              <p className="text-sm text-muted-foreground">
                Monitor compensation and recover revenue from data sharing activities.
              </p>
            </CardContent>
          </Card>

          <Card className="border border-card-border" data-testid="card-feature-security">
            <CardContent className="p-6">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Data Governance</h3>
              <p className="text-sm text-muted-foreground">
                Ensure compliance and maintain control over sensitive information.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            Trusted by enterprise teams worldwide for secure data collaboration.
          </p>
        </div>
      </main>
    </div>
  );
}
