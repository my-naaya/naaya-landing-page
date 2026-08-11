import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useFormToast } from "@/hooks/useFormToast";
import { toast } from "sonner";

// Mock sonner toast functions
vi.mock("sonner", () => ({
    toast: {
        success: vi.fn(),
        error: vi.fn(),
    },
}));

describe("useFormToast", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("should have correct initial state", () => {
        const { result } = renderHook(() => useFormToast());

        expect(result.current.isLoading).toBe(false);
        expect(result.current.error).toBeNull();
        expect(result.current.isSuccess).toBe(false);
        expect(typeof result.current.handleSubmit).toBe("function");
        expect(typeof result.current.reset).toBe("function");
    });

    it("should handle successful async execution", async () => {
        const onSuccessMock = vi.fn();
        const successMessage = "Custom success message";

        const { result } = renderHook(() =>
            useFormToast({
                successMessage,
                onSuccess: onSuccessMock,
            })
        );

        const mockAsyncFn = vi.fn().mockResolvedValue(undefined);

        // Capture the promise so we can assert on the intermediate isLoading state
        let promise: Promise<void>;
        act(() => {
            promise = result.current.handleSubmit(mockAsyncFn);
        });

        // While the promise is pending, isLoading should be true
        expect(result.current.isLoading).toBe(true);
        expect(result.current.error).toBeNull();
        expect(result.current.isSuccess).toBe(false);

        await act(async () => {
            await promise;
        });

        // After resolution, state should be updated correctly
        expect(result.current.isLoading).toBe(false);
        expect(result.current.error).toBeNull();
        expect(result.current.isSuccess).toBe(true);

        // Mocks should be called
        expect(mockAsyncFn).toHaveBeenCalledTimes(1);
        expect(toast.success).toHaveBeenCalledWith(successMessage);
        expect(onSuccessMock).toHaveBeenCalledTimes(1);
        expect(toast.error).not.toHaveBeenCalled();
    });

    it("should handle error with an Error instance", async () => {
        const errorMessage = "Something went wrong during operation";
        const { result } = renderHook(() => useFormToast());

        const mockAsyncFn = vi.fn().mockRejectedValue(new Error(errorMessage));

        await act(async () => {
            await result.current.handleSubmit(mockAsyncFn);
        });

        expect(result.current.isLoading).toBe(false);
        expect(result.current.error).toBe(errorMessage);
        expect(result.current.isSuccess).toBe(false);

        expect(toast.error).toHaveBeenCalledWith(errorMessage);
        expect(toast.success).not.toHaveBeenCalled();
    });

    it("should handle unknown error with defaultErrorMessage fallback", async () => {
        const defaultErrorMessage = "My custom fallback error message";
        const { result } = renderHook(() =>
            useFormToast({ defaultErrorMessage })
        );

        // Reject with a string instead of an Error object
        const mockAsyncFn = vi.fn().mockRejectedValue("String error");

        await act(async () => {
            await result.current.handleSubmit(mockAsyncFn);
        });

        expect(result.current.isLoading).toBe(false);
        expect(result.current.error).toBe(defaultErrorMessage);
        expect(result.current.isSuccess).toBe(false);

        expect(toast.error).toHaveBeenCalledWith(defaultErrorMessage);
        expect(toast.success).not.toHaveBeenCalled();
    });

    it("should reset error and isSuccess states when reset() is called", async () => {
        const { result } = renderHook(() => useFormToast());

        // Setup an error state first
        const mockAsyncFn = vi.fn().mockRejectedValue(new Error("Test Error"));
        await act(async () => {
            await result.current.handleSubmit(mockAsyncFn);
        });

        expect(result.current.error).toBe("Test Error");
        expect(result.current.isSuccess).toBe(false);

        // Call reset
        act(() => {
            result.current.reset();
        });

        expect(result.current.error).toBeNull();
        expect(result.current.isSuccess).toBe(false);
    });

    it("should reset properly after a success", async () => {
        const { result } = renderHook(() => useFormToast());

        // Setup success state
        const mockAsyncFn = vi.fn().mockResolvedValue(undefined);
        await act(async () => {
            await result.current.handleSubmit(mockAsyncFn);
        });

        expect(result.current.error).toBeNull();
        expect(result.current.isSuccess).toBe(true);

        // Call reset
        act(() => {
            result.current.reset();
        });

        expect(result.current.error).toBeNull();
        expect(result.current.isSuccess).toBe(false);
    });
});
