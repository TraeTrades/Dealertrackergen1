export default function More() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8">
      <div className="text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-6xl lg:text-8xl font-bold text-primary animate-pulse">
            Built by the Best
          </h1>
          <h2 className="text-4xl lg:text-6xl font-bold text-muted-foreground">
            Trae is the Best
          </h2>
        </div>
        
        <div className="flex justify-center">
          <div className="w-32 h-1 bg-gradient-to-r from-primary to-secondary rounded-full"></div>
        </div>
        
        <div className="text-xl text-muted-foreground max-w-2xl mx-auto">
          This hidden page celebrates excellence in software development and the dedication to creating powerful tools for dealership operations.
        </div>
      </div>
    </div>
  );
}