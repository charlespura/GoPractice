package main

import (
	"crypto/pbkdf2"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"log"
	"net/http"
	"net/mail"
	"strings"
	"sync"
	"time"
)

// User is stored in memory only — restarting the server clears all accounts.
type User struct {
	ID        int       `json:"id"`
	Name      string    `json:"name"`
	Email     string    `json:"email"`
	CreatedAt time.Time `json:"createdAt"`
	salt      []byte
	hash      []byte
}

// Store holds users and login sessions in memory (no database).
type Store struct {
	mu       sync.RWMutex
	users    map[string]*User // key: lowercase email
	sessions map[string]*User // key: session token
	nextID   int
}

func NewStore() *Store {
	return &Store{users: map[string]*User{}, sessions: map[string]*User{}, nextID: 1}
}

func hashPassword(password string, salt []byte) []byte {
	h, err := pbkdf2.Key(sha256.New, password, salt, 100_000, 32)
	if err != nil {
		panic(err)
	}
	return h
}

func randomBytes(n int) []byte {
	b := make([]byte, n)
	rand.Read(b)
	return b
}

func (s *Store) Register(name, email, password string) (*User, bool) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, exists := s.users[email]; exists {
		return nil, false
	}
	salt := randomBytes(16)
	u := &User{
		ID:        s.nextID,
		Name:      name,
		Email:     email,
		CreatedAt: time.Now(),
		salt:      salt,
		hash:      hashPassword(password, salt),
	}
	s.users[email] = u
	s.nextID++
	return u, true
}

func (s *Store) Authenticate(email, password string) (*User, bool) {
	s.mu.RLock()
	u, ok := s.users[email]
	s.mu.RUnlock()
	if !ok {
		return nil, false
	}
	if subtle.ConstantTimeCompare(hashPassword(password, u.salt), u.hash) != 1 {
		return nil, false
	}
	return u, true
}

func (s *Store) NewSession(u *User) string {
	token := hex.EncodeToString(randomBytes(32))
	s.mu.Lock()
	s.sessions[token] = u
	s.mu.Unlock()
	return token
}

func (s *Store) UserForToken(token string) (*User, bool) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	u, ok := s.sessions[token]
	return u, ok
}

func (s *Store) EndSession(token string) {
	s.mu.Lock()
	delete(s.sessions, token)
	s.mu.Unlock()
}

// ---------- HTTP helpers ----------

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(v)
}

func writeError(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]string{"error": msg})
}

func bearerToken(r *http.Request) string {
	return strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")
}

func cors(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

type authResponse struct {
	Token string `json:"token"`
	User  *User  `json:"user"`
}

func main() {
	store := NewStore()
	mux := http.NewServeMux()

	mux.HandleFunc("POST /api/register", func(w http.ResponseWriter, r *http.Request) {
		var in struct {
			Name     string `json:"name"`
			Email    string `json:"email"`
			Password string `json:"password"`
		}
		if err := json.NewDecoder(r.Body).Decode(&in); err != nil {
			writeError(w, http.StatusBadRequest, "invalid JSON body")
			return
		}
		in.Name = strings.TrimSpace(in.Name)
		in.Email = strings.ToLower(strings.TrimSpace(in.Email))

		switch {
		case in.Name == "":
			writeError(w, http.StatusBadRequest, "name is required")
			return
		case !validEmail(in.Email):
			writeError(w, http.StatusBadRequest, "a valid email is required")
			return
		case len(in.Password) < 6:
			writeError(w, http.StatusBadRequest, "password must be at least 6 characters")
			return
		}

		u, ok := store.Register(in.Name, in.Email, in.Password)
		if !ok {
			writeError(w, http.StatusConflict, "email is already registered")
			return
		}
		writeJSON(w, http.StatusCreated, authResponse{Token: store.NewSession(u), User: u})
	})

	mux.HandleFunc("POST /api/login", func(w http.ResponseWriter, r *http.Request) {
		var in struct {
			Email    string `json:"email"`
			Password string `json:"password"`
		}
		if err := json.NewDecoder(r.Body).Decode(&in); err != nil {
			writeError(w, http.StatusBadRequest, "invalid JSON body")
			return
		}
		u, ok := store.Authenticate(strings.ToLower(strings.TrimSpace(in.Email)), in.Password)
		if !ok {
			writeError(w, http.StatusUnauthorized, "invalid email or password")
			return
		}
		writeJSON(w, http.StatusOK, authResponse{Token: store.NewSession(u), User: u})
	})

	mux.HandleFunc("GET /api/me", func(w http.ResponseWriter, r *http.Request) {
		u, ok := store.UserForToken(bearerToken(r))
		if !ok {
			writeError(w, http.StatusUnauthorized, "not logged in")
			return
		}
		writeJSON(w, http.StatusOK, u)
	})

	mux.HandleFunc("POST /api/logout", func(w http.ResponseWriter, r *http.Request) {
		store.EndSession(bearerToken(r))
		w.WriteHeader(http.StatusNoContent)
	})

	addr := ":8081"
	log.Printf("Go Login API running on http://localhost%s (in-memory, no database)", addr)
	log.Fatal(http.ListenAndServe(addr, cors(mux)))
}

func validEmail(email string) bool {
	addr, err := mail.ParseAddress(email)
	return err == nil && addr.Address == email
}
