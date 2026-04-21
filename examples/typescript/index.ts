/**
 * This example demonstrates how to correctly type and consume
 * injected contextual services in TypeScript.
 *
 * We'll create a simple logging service, a component that uses it,
 * and a basic dependency injection (DI) container to wire them up.
 */

// --- 1. Define the Service Contract (Interface) ---
// It's best practice to depend on abstractions (interfaces), not concrete implementations.
// This makes your code more flexible and easier to test.
interface LoggerService {
  log(message: string): void;
}

// --- 2. Create a Concrete Implementation ---
// This is the actual class that does the work.
class ConsoleLogger implements LoggerService {
  log(message: string) {
    console.log(`[INFO] ${message}`);
  }
}

class FancyLogger implements LoggerService {
  log(message: string) {
    console.log(`✨ fancy-log: ${message} ✨`);
  }
}

// --- 3. Simulate a DI Container / Context ---
// In a real application, this would be provided by a framework.
// This simple version helps illustrate the concept.
type ServiceToken<T> = {
  // Using a class-like structure for tokens provides a clear, typed identity
  // for each service, preventing naming collisions.
  __service_type__?: T;
};

class Container {
  private services = new Map<ServiceToken<any>, any>();

  // Register a concrete instance for a given service token.
  register<T>(token: ServiceToken<T>, instance: T): void {
    this.services.set(token, instance);
  }

  // Resolve (get) a service instance by its token.
  resolve<T>(token: ServiceToken<T>): T {
    const service = this.services.get(token);
    if (!service) {
      // Good error messages are a feature!
      throw new Error(`Service not found for the given token. Did you forget to register it?`);
    }
    return service as T;
  }
}

// --- 4. Define Service Tokens ---
// These act as unique keys for our services in the container.
const LoggerServiceToken: ServiceToken<LoggerService> = {};

// --- 5. Create a Component that Consumes the Service ---
class UserProfile {
  private logger: LoggerService;

  // The service is "injected" here. The component doesn't know or care
  // which *kind* of logger it gets, only that it matches the LoggerService interface.
  constructor(container: Container) {
    this.logger = container.resolve(LoggerServiceToken);
  }

  loadProfile(userId: string) {
    this.logger.log(`Loading profile for user ${userId}...`);
    // ...imagine fetching user data here...
    this.logger.log(`Successfully loaded profile for ${userId}.`);
  }
}

// --- 6. Wire It All Up and Run ---
function main() {
  console.log('--- Running with ConsoleLogger ---');

  // Create our DI container.
  const appContainer = new Container();

  // Register the `ConsoleLogger` as the implementation for `LoggerService`.
  appContainer.register(LoggerServiceToken, new ConsoleLogger());

  // Create an instance of our component. The container injects the logger.
  const userProfile = new UserProfile(appContainer);
  userProfile.loadProfile('user-123');

  console.log('\n--- Running with FancyLogger ---');

  // Now, let's swap out the implementation. No changes are needed in UserProfile.
  const anotherContainer = new Container();
  anotherContainer.register(LoggerServiceToken, new FancyLogger());

  const anotherProfile = new UserProfile(anotherContainer);
  anotherProfile.loadProfile('user-456');
}

// To run this file, you can use a tool like ts-node:
// `npx ts-node examples/typescript/index.ts`
main();