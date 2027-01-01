import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Anchor,
  Lightbulb,
  AlertTriangle,
  Wrench,
  Ship,
  ThumbsUp,
  MessageSquare,
  Share2,
  Image,
  MapPin,
  Smile,
  Star,
  TrendingUp,
  MessageCircle,
  Waves,
  Fish,
} from "lucide-react";
import {
  forumCategories,
  locationFilters,
  forumPosts,
  weatherAlerts,
  trendingTopics,
  honorMembers,
  forumInfo,
} from "@/data/forum";

export default function Forum() {
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("astuces");

  const getCategoryIcon = (icon: string) => {
    switch (icon) {
      case "lightbulb":
        return <Lightbulb className="h-4 w-4" />;
      case "alert-triangle":
        return <AlertTriangle className="h-4 w-4" />;
      case "wrench":
        return <Wrench className="h-4 w-4" />;
      case "anchor":
        return <Anchor className="h-4 w-4" />;
      default:
        return <MessageSquare className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-7xl px-4 py-8">
        <div className="grid gap-6 lg:grid-cols-4">
          {/* Left Sidebar */}
          <div className="space-y-6">
            {/* Community Card */}
            <Card className="bg-white">
              <CardContent className="p-4">
                <h2 className="font-semibold">Communauté</h2>
                <p className="text-sm text-muted-foreground">{forumInfo.subtitle}</p>
                <div className="mt-4 space-y-1">
                  {forumCategories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                        selectedCategory === category.id
                          ? "bg-primary/10 text-primary font-medium"
                          : "text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      {getCategoryIcon(category.icon)}
                      {category.label}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Honor Board */}
            <Card className="bg-white">
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-amber-500" />
                  <span className="font-semibold">Tableau d'Honneur</span>
                </div>
                <div className="mt-4 space-y-3">
                  {honorMembers.map((member) => (
                    <div key={member.id} className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={member.avatar} />
                        <AvatarFallback>{member.name[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{member.name}</p>
                        <p className="text-xs text-primary">{member.title}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Feed */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Forum du Sénégal</h1>
              <p className="mt-1 text-muted-foreground">{forumInfo.description}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outline">Poser une question</Button>
              <div className="flex flex-wrap gap-2">
                {locationFilters.map((filter) => (
                  <Button
                    key={filter.id}
                    variant={selectedLocation === filter.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedLocation(filter.id)}
                  >
                    {filter.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* New Post Input */}
            <Card className="bg-white">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Avatar>
                    <AvatarFallback>U</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <Input
                      placeholder="Partagez une astuce ou une photo de votre prise..."
                      className="border-0 bg-muted/50 focus-visible:ring-0"
                    />
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm">
                          <Image className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <MapPin className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Smile className="h-4 w-4" />
                        </Button>
                      </div>
                      <Button size="sm">Publier</Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Posts */}
            {forumPosts.map((post) => (
              <Card key={post.id} className="bg-white">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Avatar>
                      <AvatarImage src={post.avatar} />
                      <AvatarFallback>{post.author[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{post.author}</span>
                        {post.authorBadge && (
                          <Badge variant="secondary" className="text-xs">
                            {post.authorBadge}
                          </Badge>
                        )}
                        {post.authorRole && (
                          <Badge variant="outline" className="text-xs text-primary">
                            {post.authorRole}
                          </Badge>
                        )}
                        <span className="text-sm text-muted-foreground">• {post.time}</span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed">{post.content}</p>
                      {post.image && (
                        <div className="mt-3 overflow-hidden rounded-lg bg-gradient-to-br from-primary/20 to-teal-500/20 h-64 flex items-center justify-center">
                          <Fish className="h-16 w-16 text-primary/40" />
                        </div>
                      )}
                      <div className="mt-4 flex items-center gap-6">
                        <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
                          <ThumbsUp className="h-4 w-4" />
                          {post.likes} J'aime
                        </button>
                        <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
                          <MessageSquare className="h-4 w-4" />
                          {post.replies} Réponses
                        </button>
                        <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
                          <Share2 className="h-4 w-4" />
                          Partager
                        </button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Weather Alerts */}
            <Card className="bg-white">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-coral">
                    <Waves className="h-5 w-5" />
                    <span className="font-semibold">Alertes Météo</span>
                  </div>
                  <Badge variant="destructive">URGENT</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {weatherAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`rounded-lg p-3 ${
                      alert.type === "houle"
                        ? "bg-amber-50 border-l-4 border-amber-500"
                        : "bg-green-50 border-l-4 border-green-500"
                    }`}
                  >
                    <p className={`text-sm font-semibold ${
                      alert.type === "houle" ? "text-amber-700" : "text-green-700"
                    }`}>
                      {alert.title}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{alert.description}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Trending Topics */}
            <Card className="bg-white">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Discussions Tendances</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {trendingTopics.map((topic) => (
                  <div key={topic.id}>
                    <p className="font-semibold text-foreground">{topic.hashtag}</p>
                    <p className="text-xs text-primary">
                      {topic.participants} pêcheurs participent
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Expert Help */}
            <Card className="bg-muted/50">
              <CardContent className="p-4">
                <p className="font-semibold">Besoin d'aide technique ?</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Nos experts mécaniciens sont disponibles 24/7 pour vos questions urgentes sur le forum.
                </p>
                <Button variant="default" className="mt-4 w-full gap-2">
                  <MessageCircle className="h-4 w-4" />
                  Consulter un Expert
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
